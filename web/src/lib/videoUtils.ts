import type { LiveMessage, MessageReader, VideoPacket } from "../types";

const MESSAGE_HEAD = 5;
const PACKET_HEAD = 12;
const VIDEO_MESSAGE = 1;
const IS_SIZE = 0x80;
const IS_SETTINGS = 0x40;
const IS_KEY = 0x20;

export function joinBytes(first: Uint8Array, second: Uint8Array): Uint8Array<ArrayBuffer> {
  const joined = new Uint8Array(first.length + second.length);
  joined.set(first);
  joined.set(second, first.length);
  return joined;
}

/** Cuts what the server sends into messages, however the network divided it. */
export function createMessageReader(): MessageReader {
  let held = new Uint8Array();
  return (chunk) => {
    held = joinBytes(held, chunk);
    const messages: LiveMessage[] = [];
    let start = 0;
    while (held.length >= start + MESSAGE_HEAD) {
      const end = start + MESSAGE_HEAD + new DataView(held.buffer).getUint32(start + 1);
      if (held.length < end) break;
      const content = held.slice(start + MESSAGE_HEAD, end);
      messages.push(
        held[start] === VIDEO_MESSAGE
          ? { kind: "video", packet: readPacket(content) }
          : { kind: "note", note: JSON.parse(new TextDecoder().decode(content)) },
      );
      start = end;
    }
    held = held.slice(start);
    return messages;
  };
}

function readPacket(bytes: Uint8Array<ArrayBuffer>): VideoPacket {
  const [flags = 0] = bytes;
  if (flags & IS_SIZE) return { kind: "size" };
  const data = bytes.slice(PACKET_HEAD);
  if (flags & IS_SETTINGS) return { kind: "settings", data };
  return { kind: flags & IS_KEY ? "key" : "change", data };
}

/** The name a browser knows this H.264 video by, from the settings that come before it. */
export function codecOf(settings: Uint8Array): string {
  // A block of settings starts after 0 0 1, and the one that names the profile has type 7.
  const start = settings.findIndex(
    (byte, at) => (byte & 0x1f) === 7 && settings[at - 1] === 1 && settings[at - 2] === 0 && settings[at - 3] === 0,
  );
  const profile = settings.slice(start + 1, start + 4);
  return `avc1.${profile.toHex()}`;
}
