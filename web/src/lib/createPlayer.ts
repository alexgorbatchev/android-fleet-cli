import type { IPlayer, IPlayerEvents, ISurface } from "../types";
import { RequestError } from "./RequestError";
import { codecOf, joinBytes } from "./videoUtils";

const FRAME_US = 33_333;

const UNSUPPORTED = "This browser cannot show live video. Use a current version of Chrome, Edge, Firefox or Safari.";

/** Decodes video as it arrives and draws each picture at once. */
export function createPlayer(surface: ISurface, { onShown, onBroken }: IPlayerEvents): IPlayer {
  if (!("VideoDecoder" in globalThis)) throw new RequestError(UNSUPPORTED);
  let settings = new Uint8Array();
  let known = "";
  let count = 0;
  const decoder = new VideoDecoder({
    output(frame) {
      const { canvas } = surface;
      if (canvas) {
        const { displayWidth: width, displayHeight: height } = frame;
        // Setting a size, even the same one, clears a canvas.
        if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
        canvas.getContext("2d")?.drawImage(frame, 0, 0);
      }
      frame.close();
      onShown();
    },
    error: onBroken,
  });
  return {
    take(packet) {
      if (packet.kind === "size" || decoder.state === "closed") return;
      if (packet.kind === "settings") {
        settings = packet.data;
        return;
      }
      const isKey = packet.kind === "key";
      if (isKey && known !== settings.toHex()) {
        known = settings.toHex();
        decoder.configure({ codec: codecOf(settings), optimizeForLatency: true });
      }
      if (!known) return;
      decoder.decode(
        new EncodedVideoChunk({
          type: isKey ? "key" : "delta",
          timestamp: count++ * FRAME_US,
          data: isKey ? joinBytes(settings, packet.data) : packet.data,
        }),
      );
    },
    close() {
      if (decoder.state !== "closed") decoder.close();
    },
  };
}
