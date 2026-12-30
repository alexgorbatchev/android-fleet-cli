import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { Command } from "../Command";

const meta: Meta<typeof Command> = {
  component: Command,
  title: "android-fleet-dashboard/components/Command",
};

export default meta;

type Story = StoryObj<typeof Command>;

const Default: Story = {
  args: { children: "android-fleet login" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("android-fleet login")).toBeVisible();
  },
};

export { Default as Command };
