import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { Reference } from "../Reference";

const meta: Meta<typeof Reference> = {
  component: Reference,
  title: "android-fleet-dashboard/components/Reference",
};

export default meta;

type Story = StoryObj<typeof Reference>;

export const Issue: Story = {
  args: { text: "https://example.com/issues/42" },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("link", { name: args.text })).toHaveAttribute("href", args.text);
  },
};

export const Thread: Story = {
  args: { text: "t3-thread://v2/environment-id/thread-id" },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("link", { name: args.text })).toHaveAttribute("href", args.text);
  },
};

export const Ticket: Story = {
  args: { text: "MAP-42" },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText(args.text)).toBeVisible();
    await expect(canvas.queryByRole("link")).toBeNull();
  },
};
