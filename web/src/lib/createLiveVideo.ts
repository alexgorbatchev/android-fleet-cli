import { RETRY_MS, SLOW_MS } from "../constants";
import type {
  ILiveVideo,
  ILiveVideoSnapshot,
  IPlayer,
  ISurface,
  IVisibilitySource,
  Listener,
  PlayerFactory,
  Watch,
} from "../types";
import { RequestError } from "./RequestError";
import { createMessageReader } from "./videoUtils";

const SLOW = "The phone's screen may be off. It turns on when you use the phone, and with the power button.";

interface ILiveVideoOptions {
  watch: Watch;
  page: IVisibilitySource;
  createPlayer: PlayerFactory;
  retryMs?: number;
  slowMs?: number;
}

/** Shows a phone live while someone looks, and asks again when the connection breaks. */
export function createLiveVideo({
  watch,
  page,
  createPlayer,
  retryMs = RETRY_MS,
  slowMs = SLOW_MS,
}: ILiveVideoOptions): ILiveVideo {
  const surface: ISurface = { canvas: null };
  const listeners = new Set<Listener>();
  let snapshot: ILiveVideoSnapshot = { state: "connecting", message: "" };
  let running: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const update = (state: ILiveVideoSnapshot["state"], message = ""): void => {
    if (snapshot.state === state && snapshot.message === message) return;
    snapshot = { state, message };
    for (const listener of listeners) listener();
  };
  const stop = (): void => {
    clearTimeout(timer);
    running?.abort();
    running = undefined;
  };
  const openPlayer = (signal: AbortSignal): IPlayer => {
    const player = createPlayer(surface, {
      onShown() {
        if (signal.aborted) return;
        clearTimeout(timer);
        update("showing");
      },
      onBroken: () => signal.aborted || start(),
    });
    signal.addEventListener("abort", player.close);
    return player;
  };
  const run = async (player: IPlayer, signal: AbortSignal): Promise<void> => {
    const read = createMessageReader();
    const reader = (await watch(signal)).getReader();
    // Safari cannot loop over a stream itself.
    for (let piece = await reader.read(); !piece.done; piece = await reader.read()) {
      for (const message of read(piece.value)) {
        if (message.kind === "video") player.take(message.packet);
        else if (message.note.trouble) {
          clearTimeout(timer);
          update("failed", message.note.trouble);
        }
      }
    }
  };
  const start = (): void => {
    stop();
    if (page.hidden) return;
    const round = new AbortController();
    let player: IPlayer;
    try {
      player = openPlayer(round.signal);
    } catch (error) {
      update("failed", RequestError.messageOf(error));
      return;
    }
    running = round;
    timer = setTimeout(() => update("connecting", SLOW), slowMs);
    const goOn = (message?: string): void => {
      if (round.signal.aborted) return;
      stop();
      update("connecting", message);
      timer = setTimeout(start, retryMs);
    };
    run(player, round.signal).then(
      () => goOn(),
      (error: unknown) => goOn(RequestError.messageOf(error)),
    );
  };

  return {
    getSnapshot: () => snapshot,
    show(canvas) {
      surface.canvas = canvas;
    },
    restart() {
      update("connecting");
      start();
    },
    subscribe(onChange) {
      listeners.add(onChange);
      if (listeners.size === 1) {
        page.addEventListener("visibilitychange", start);
        start();
      }
      return () => {
        listeners.delete(onChange);
        if (listeners.size > 0) return;
        page.removeEventListener("visibilitychange", start);
        stop();
      };
    },
  };
}
