import { expect, test } from "bun:test";
import type { ILiveVideoSnapshot, IPlayerEvents, Listener } from "../../types";
import { createLiveVideo } from "../createLiveVideo";
import { RequestError } from "../RequestError";
import { factory_message, factory_packet, factory_page, factory_player, fixture_ignore } from "./fixtures";

test("plays while somebody listens, and tells the server when nobody does", async () => {
  const taken: string[] = [];
  const listeners = new Set<Listener>();
  const signals: AbortSignal[] = [];
  let events: IPlayerEvents | undefined;
  const video = createLiveVideo({
    async watch(signal) {
      signals.push(signal);
      return new ReadableStream({
        start: (controller) => controller.enqueue(factory_message(1, factory_packet("key", [1]))),
      });
    },
    page: factory_page(listeners),
    createPlayer(_, given) {
      events = given;
      return factory_player(taken);
    },
  });
  const seen: ILiveVideoSnapshot["state"][] = [];
  const stop = video.subscribe(() => seen.push(video.getSnapshot().state));
  const stopOther = video.subscribe(fixture_ignore);
  await Bun.sleep(1);
  expect(taken).toEqual(["key"]);
  events?.onShown();
  events?.onShown();
  expect(seen).toEqual(["showing"]);
  stop();
  expect(signals[0]?.aborted).toBe(false);
  stopOther();
  expect(signals.map(({ aborted }) => aborted)).toEqual([true]);
  expect(taken).toEqual(["key", "closed"]);
  expect(listeners.size).toBe(0);
  events?.onShown();
  events?.onBroken();
  expect(signals).toHaveLength(1);
});

test("asks again when the connection breaks, and after a picture that could not be decoded", async () => {
  let asked = 0;
  let events: IPlayerEvents | undefined;
  const answers = [
    Promise.reject(new RequestError("The server is not responding.")),
    Promise.resolve(new ReadableStream({ start: (controller) => controller.close() })),
    Promise.resolve(new ReadableStream()),
    Promise.resolve(new ReadableStream()),
  ];
  const video = createLiveVideo({
    watch: async () => answers[asked++] ?? new ReadableStream(),
    page: factory_page(new Set()),
    createPlayer(_, given) {
      events = given;
      return factory_player([]);
    },
    retryMs: 5,
    slowMs: 1_000,
  });
  const messages: string[] = [];
  const stop = video.subscribe(() => messages.push(video.getSnapshot().message));
  while (asked < 3) await Bun.sleep(1);
  expect(messages).toEqual(["The server is not responding.", ""]);
  events?.onBroken();
  expect(asked).toBe(4);
  stop();
});

test("says why there is no picture, and tries again when asked", async () => {
  const signals: AbortSignal[] = [];
  let playerEvents: IPlayerEvents | undefined;
  const notes = ['{"trouble":"No encoder"}', "{}"];
  const video = createLiveVideo({
    async watch(signal) {
      signals.push(signal);
      const note = new TextEncoder().encode(notes.shift());
      return new ReadableStream({ start: (controller) => controller.enqueue(factory_message(0, note)) });
    },
    page: factory_page(new Set()),
    createPlayer(_, events) {
      playerEvents = events;
      return factory_player([]);
    },
    slowMs: 10,
  });
  const stop = video.subscribe(fixture_ignore);
  await Bun.sleep(1);
  expect(video.getSnapshot()).toEqual({ state: "failed", message: "No encoder" });
  video.restart();
  expect(video.getSnapshot()).toEqual({ state: "connecting", message: "" });
  await Bun.sleep(15);
  expect(video.getSnapshot()).toEqual({ state: "waiting", message: "" });
  expect(signals.map(({ aborted }) => aborted)).toEqual([true, false]);
  playerEvents?.onShown();
  expect(video.getSnapshot()).toEqual({ state: "showing", message: "" });
  stop();
});

test("asks for nothing while the page is hidden, or when the browser cannot show video", () => {
  let asked = 0;
  let isHidden = true;
  const listeners = new Set<Listener>();
  const watch = async (): Promise<ReadableStream> => {
    asked++;
    return new ReadableStream();
  };
  const hidden = createLiveVideo({
    watch,
    page: factory_page(listeners, () => isHidden),
    createPlayer: () => factory_player([]),
  });
  const stop = hidden.subscribe(fixture_ignore);
  expect(asked).toBe(0);
  isHidden = false;
  for (const listener of listeners) listener();
  expect(asked).toBe(1);
  stop();
  const unsupported = createLiveVideo({
    watch,
    page: factory_page(new Set()),
    createPlayer() {
      throw new RequestError("This browser cannot show live video.");
    },
  });
  unsupported.subscribe(fixture_ignore)();
  expect(unsupported.getSnapshot()).toEqual({ state: "failed", message: "This browser cannot show live video." });
  expect(asked).toBe(1);
});
