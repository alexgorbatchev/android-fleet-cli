import { expect, test } from "bun:test";
import type { IPhone } from "../../types";
import { describePhone, formatSpan, shortenFeature } from "../formatUtils";

test("words a length of time", () => {
  expect([4_000, 90_000, 3_600_000, 5_400_000].map(formatSpan)).toEqual(["4s", "2m", "1h", "1h 30m"]);
});

test("drops the prefix that features share", () => {
  expect(shortenFeature("android.hardware.camera.front")).toBe("camera.front");
  expect(shortenFeature("com.google.android.feature.PIXEL")).toBe("com.google.android.feature.PIXEL");
});

test("describes a phone by its serial number until it was read", () => {
  const unread: IPhone = {
    serial: "A1B2C3D4",
    name: "pixel-7a",
    machine: "workshop",
    status: "Ready",
    tone: "good",
    trouble: "",
    paused: false,
    isolated: false,
    facts: null,
    battery: null,
    loan: "",
    shot_at: 0,
    seen_at: 0,
    emulator: "",
  };
  const facts = {
    model: "Pixel 7a",
    android: "16",
    sdk: 36,
    abis: [],
    gpu: "",
    features: [],
    width: 1080,
    height: 2400,
    ram_mb: 8192,
    build: "",
    patch: "",
  };
  expect(describePhone(unread)).toBe("A1B2C3D4");
  expect(describePhone({ ...unread, facts })).toBe("Pixel 7a, Android 16");
  expect(describePhone({ ...unread, facts, emulator: "17" })).toBe("Emulator, Android 17");
});
