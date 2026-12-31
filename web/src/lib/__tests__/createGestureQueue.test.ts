import { expect, test } from "bun:test";
import type { IGesture } from "../../types";
import { createGestureQueue } from "../createGestureQueue";
import { fixture_ignore } from "./fixtures";

test("sends one request at a time, with only the last place of a moving finger", async () => {
  const sent: IGesture[][] = [];
  const requests = Array.from({ length: 2 }, () => Promise.withResolvers<void>());
  const act = createGestureQueue((gestures) => {
    sent.push(gestures);
    return requests[sent.length - 1]?.promise ?? Promise.resolve();
  }, fixture_ignore);
  act({ kind: "down", finger: 0, x: 1 });
  act({ kind: "move", finger: 0, x: 2 });
  act({ kind: "move", finger: 1, x: 7 });
  act({ kind: "move", finger: 1, x: 8 });
  act({ kind: "up", finger: 0, x: 3 });
  act({ kind: "text", text: "a" });
  act({ kind: "text", text: "b" });
  expect(sent).toEqual([[{ kind: "down", finger: 0, x: 1 }]]);
  requests[0]?.resolve();
  await Bun.sleep(0);
  expect(sent[1]).toEqual([
    { kind: "move", finger: 0, x: 2 },
    { kind: "move", finger: 1, x: 8 },
    { kind: "up", finger: 0, x: 3 },
    { kind: "text", text: "ab" },
  ]);
});

test("drops what waited behind a refused request, and goes on with the next", async () => {
  const failures: unknown[] = [];
  const sent: IGesture[][] = [];
  const answers = [Promise.reject(new Error("no")), Promise.resolve()];
  const act = createGestureQueue(
    async (gestures) => {
      sent.push(gestures);
      await answers.shift();
    },
    (error) => failures.push(error),
  );
  act({ kind: "key", key: 3 });
  act({ kind: "key", key: 4 });
  await Bun.sleep(0);
  expect(failures).toEqual([new Error("no")]);
  act({ kind: "key", key: 26 });
  await Bun.sleep(0);
  expect(sent).toEqual([[{ kind: "key", key: 3 }], [{ kind: "key", key: 26 }]]);
});
