import { expect, test } from "bun:test";
import type { IFeatureNode } from "../../types";
import { nestFeatures } from "../featureUtils";

/** One line per row, indented by its depth. */
function draw(nodes: IFeatureNode[], depth = 0): string[] {
  return nodes.flatMap(({ name, count, children }) => [
    `${"  ".repeat(depth)}${name} ${count}`,
    ...draw(children, depth + 1),
  ]);
}

test("nests features by family and by the parts of their names", () => {
  const features = [
    "android.hardware.camera",
    "android.hardware.camera.capability.raw",
    "android.hardware.camera.front",
    "android.hardware.opengles.aep",
    "android.hardware.vulkan.compute",
    "android.hardware.vulkan.level",
    "android.software.webview",
    "com.google.android.feature.QUICK_TAP",
    "com.nxp.mifare",
  ];
  expect(draw(nestFeatures(features))).toEqual([
    "Hardware 6",
    "  camera 3",
    "    capability.raw 1",
    "    front 1",
    "  opengles.aep 1",
    "  vulkan 2",
    "    compute 1",
    "    level 1",
    "Software 1",
    "  webview 1",
    "Google 1",
    "  QUICK_TAP 1",
    "Other 1",
    "  com.nxp.mifare 1",
  ]);
});

test("leaves out families the phone has nothing of", () => {
  expect(draw(nestFeatures(["android.hardware.nfc"]))).toEqual(["Hardware 1", "  nfc 1"]);
  expect(nestFeatures([])).toEqual([]);
});
