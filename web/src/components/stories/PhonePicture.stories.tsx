import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { PhonePicture } from "../PhonePicture";
import { factory_phone, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof PhonePicture> = {
  component: PhonePicture,
  title: "android-fleet-dashboard/components/PhonePicture",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof PhonePicture>;

export const Taken: Story = {
  args: { phone: factory_phone() },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("img", { name: "Screen of pixel-7a" })).toBeVisible();
  },
};

export const NotTaken: Story = {
  args: { phone: factory_phone({ shot_at: 0, facts: null }) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "No picture yet" })).toBeVisible();
  },
};
