import { expect, test } from "bun:test";
import { gestureOfKey, isInside, keepInside, placeInPicture } from "../gestureUtils";
import { factory_keyPress } from "./fixtures";

test("passes on letters as text and the other keys by number", () => {
  expect(gestureOfKey(factory_keyPress("é"))).toEqual({ kind: "text", text: "é" });
  expect(gestureOfKey(factory_keyPress("Escape"))).toEqual({ kind: "key", key: 4, meta: 0 });
  expect(gestureOfKey(factory_keyPress("ArrowLeft", { shiftKey: true }))).toEqual({ kind: "key", key: 21, meta: 1 });
  expect(gestureOfKey(factory_keyPress("C", { metaKey: true, shiftKey: true }))).toEqual({
    kind: "key",
    key: 31,
    meta: 0x1001,
  });
});

test("leaves the browser its own keys", () => {
  for (const press of [
    factory_keyPress("Tab"),
    factory_keyPress("F5"),
    factory_keyPress("Shift"),
    factory_keyPress("v", { ctrlKey: true }),
    factory_keyPress("r", { ctrlKey: true }),
  ]) {
    expect(gestureOfKey(press)).toBeUndefined();
  }
  // AltGr writes characters on many keyboards, and Windows reports it as Control and Alt.
  expect(gestureOfKey(factory_keyPress("@", { ctrlKey: true, altKey: true }))).toEqual({ kind: "text", text: "@" });
});

test("finds the pixel under a finger, with empty bars at the sides or above", () => {
  const picture = { width: 100, height: 200 };
  expect(placeInPicture({ x: 200, y: 100 }, { width: 400, height: 200 }, picture)).toEqual({ x: 50, y: 100 });
  expect(placeInPicture({ x: 0, y: 200 }, { width: 100, height: 400 }, picture)).toEqual({ x: 0, y: 100 });
  const beside = placeInPicture({ x: 10, y: 100 }, { width: 400, height: 200 }, picture);
  expect(isInside(beside, picture)).toBe(false);
  expect(keepInside(beside, picture)).toEqual({ x: 0, y: 100 });
  expect(isInside({ x: 99, y: 199 }, picture)).toBe(true);
});
