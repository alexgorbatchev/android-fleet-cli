import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { FeatureTree } from "../FeatureTree";

const meta: Meta<typeof FeatureTree> = {
  component: FeatureTree,
  title: "android-fleet-dashboard/components/FeatureTree",
  args: {
    features: [
      "android.hardware.camera",
      "android.hardware.camera.front",
      "android.hardware.nfc",
      "android.software.webview",
    ],
  },
};

export default meta;

type Story = StoryObj<typeof FeatureTree>;

const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("treeitem", { name: "nfc" })).toBeVisible();
    await expect(canvas.queryByRole("treeitem", { name: "front" })).toBeNull();
    await userEvent.click(canvas.getByRole("treeitem", { name: "camera" }));
    await expect(canvas.getByRole("treeitem", { name: "front" })).toBeVisible();
    await userEvent.click(canvas.getByRole("treeitem", { name: "Hardware" }));
    await expect(canvas.queryByRole("treeitem", { name: "nfc" })).toBeNull();
    await expect(canvas.queryByRole("treeitem", { name: "webview" })).toBeNull();
  },
};

export { Default as FeatureTree };
