import { expect, test } from "bun:test";
import { codecOf, createMessageReader } from "../videoUtils";
import { factory_message, factory_packet } from "./fixtures";

test("finds the messages in any division of the stream", () => {
  const stream = new Uint8Array([
    ...factory_message(0, new TextEncoder().encode('{"trouble":"No encoder"}')),
    ...factory_message(1, factory_packet("size")),
    ...factory_message(1, factory_packet("key", [9, 8])),
  ]);
  const read = createMessageReader();
  const messages = Array.from(stream, (byte) => read(new Uint8Array([byte]))).flat();
  expect(messages).toEqual([
    { kind: "note", note: { trouble: "No encoder" } },
    { kind: "video", packet: { kind: "size" } },
    { kind: "video", packet: { kind: "key", data: new Uint8Array([9, 8]) } },
  ]);
  expect(createMessageReader()(stream)).toEqual(messages);
});

test("tells settings and changes apart", () => {
  const read = createMessageReader();
  const kinds = [
    ...read(factory_message(1, factory_packet("settings"))),
    ...read(factory_message(1, factory_packet("change"))),
  ];
  expect(kinds.map((message) => message.kind === "video" && message.packet.kind)).toEqual(["settings", "change"]);
});

test("names the codec from a real phone's settings", () => {
  expect(codecOf(Uint8Array.fromHex("0000000167640020acb4048050d350101010"))).toBe("avc1.640020");
});
