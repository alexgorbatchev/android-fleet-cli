import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { BatteryText } from "../BatteryText";

const meta: Meta<typeof BatteryText> = {
  component: BatteryText,
  title: "android-fleet-dashboard/components/BatteryText",
};

export default meta;

type Story = StoryObj<typeof BatteryText>;

export const Charging: Story = {
  args: { battery: { level: 84, temp: 291, charging: true } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("84%, 29.1 °C")).toBeVisible();
    await expect(canvas.getByRole("img", { name: "Charging" })).toBeVisible();
  },
};

export const OnBattery: Story = {
  args: { battery: { level: 20, temp: 300, charging: false } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Battery" })).toBeVisible();
  },
};
