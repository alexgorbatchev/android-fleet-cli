import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { ScrollBody } from "../ScrollBody";

const meta: Meta<typeof ScrollBody> = {
  component: ScrollBody,
  title: "android-fleet-dashboard/components/ScrollBody",
};

export default meta;

type Story = StoryObj<typeof ScrollBody>;

const Default: Story = {
  args: { children: "What the dialog says", isPadded: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("What the dialog says")).toBeVisible();
  },
};

export { Default as ScrollBody };
