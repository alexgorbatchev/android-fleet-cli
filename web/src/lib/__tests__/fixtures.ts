import type {
  Bytes,
  Check,
  IFleetApi,
  IKeyPress,
  IPlayer,
  IVisibilitySource,
  Listener,
  ResponseFactory,
  VideoPacket,
} from "../../types";
import { createFleetApi } from "../createFleetApi";

/** A client of a server that gives `answer` to everything. It notes every request as "METHOD url body". */
export function factory_api(answer: ResponseFactory, asked: string[] = []): IFleetApi {
  return createFleetApi(async (url, init) => {
    asked.push(`${init?.method} ${url} ${init?.body ?? ""}`.trim());
    return answer();
  });
}

export const fixture_ignore: Listener = () => undefined;

/** One message of the server to a page that watches a phone: a note, or video. */
export function factory_message(kind: number, content: Uint8Array): Bytes {
  const message = new Uint8Array(5 + content.length);
  message[0] = kind;
  new DataView(message.buffer).setUint32(1, content.length);
  message.set(content, 5);
  return message;
}

const FLAGS: Record<VideoPacket["kind"], number> = { size: 0x80, settings: 0x40, key: 0x20, change: 0 };

export function factory_packet(kind: VideoPacket["kind"], data: number[] = []): Bytes {
  return new Uint8Array([FLAGS[kind], 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, data.length, ...data]);
}

export function factory_keyPress(key: string, change: Partial<IKeyPress> = {}): IKeyPress {
  return { key, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, ...change };
}

/** A page somebody can look away from. */
export function factory_page(listeners: Set<Listener>, isHidden: Check = () => false): IVisibilitySource {
  return {
    get hidden() {
      return isHidden();
    },
    addEventListener: (_, listener) => listeners.add(listener),
    removeEventListener: (_, listener) => listeners.delete(listener),
  };
}

/** A player that notes the kinds of what it is given. */
export function factory_player(taken: string[]): IPlayer {
  return { take: ({ kind }) => taken.push(kind), close: () => taken.push("closed") };
}
