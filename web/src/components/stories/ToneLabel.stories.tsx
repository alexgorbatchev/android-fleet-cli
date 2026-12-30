import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { ToneLabel } from "../ToneLabel";

const meta: Meta<typeof ToneLabel> = {
  component: ToneLabel,
  title: "android-fleet-dashboard/components/ToneLabel",
};

export default meta;

type Story = StoryObj<typeof ToneLabel>;

export const Good: Story = {
  args: { tone: "good", children: "Ready" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Ready")).toBeVisible();
  },
};

export const Warn: Story = {
  args: { tone: "warn", children: "Needs cleaning when it returns" },
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("ToneLabel")).toHaveAttribute("data-tone", "warn");
  },
};
