import { expect, test } from "bun:test";
import type { IVisibilitySource, Listener } from "../../types";
import { createLiveStore } from "../createLiveStore";

test("loads for the first listener and stops after the last", async () => {
  const listeners = new Set<Listener>();
  const page: IVisibilitySource = {
    hidden: false,
    addEventListener: (_, listener) => listeners.add(listener),
    removeEventListener: (_, listener) => listeners.delete(listener),
  };
  let loads = 0;
  const store = createLiveStore(async () => ++loads, page, 60_000);
  const stop = store.subscribe(() => undefined);
  const stopOther = store.subscribe(() => undefined);
  await Bun.sleep(0);
  expect(store.getSnapshot()).toEqual({ data: 1, error: undefined, isFetching: false });
  for (const listener of listeners) listener();
  await Bun.sleep(0);
  expect(store.getSnapshot().data).toBe(2);
  stop();
  expect(listeners.size).toBe(1);
  stopOther();
  expect(listeners.size).toBe(0);
});

test("a hidden page asks for nothing", async () => {
  const listeners = new Set<Listener>();
  const page: IVisibilitySource = {
    hidden: true,
    addEventListener: (_, listener) => listeners.add(listener),
    removeEventListener: (_, listener) => listeners.delete(listener),
  };
  let loads = 0;
  const stop = createLiveStore(async () => ++loads, page, 1).subscribe(() => undefined);
  await Bun.sleep(5);
  expect(loads).toBe(1);
  stop();
});

test("a change wins over an answer that was asked for before it", async () => {
  const waiting = Promise.withResolvers<string>();
  const page: IVisibilitySource = { hidden: false, addEventListener: () => {}, removeEventListener: () => {} };
  const store = createLiveStore(() => waiting.promise, page);
  const loading = store.refetch();
  store.replace("changed");
  waiting.resolve("old");
  await loading;
  expect(store.getSnapshot()).toEqual({ data: "changed", error: undefined, isFetching: false });
});

test("a failure keeps what was known", async () => {
  const page: IVisibilitySource = { hidden: false, addEventListener: () => {}, removeEventListener: () => {} };
  const answers = [Promise.resolve("known"), Promise.reject(new Error("offline"))];
  const store = createLiveStore(async () => answers.shift(), page);
  await store.refetch();
  await store.refetch();
  expect(store.getSnapshot()).toEqual({ data: "known", error: new Error("offline"), isFetching: false });
});
