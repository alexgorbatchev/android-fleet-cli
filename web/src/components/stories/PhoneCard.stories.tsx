import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { PhoneCard } from "../PhoneCard";
import { factory_loan, factory_phone, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof PhoneCard> = {
  component: PhoneCard,
  title: "android-fleet-dashboard/components/PhoneCard",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof PhoneCard>;

export const OnLoan: Story = {
  args: { phone: factory_phone({ status: "On loan", tone: "busy", loan: "loan-1" }), loan: factory_loan() },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: "pixel-7a" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Show loan: Test the new map screen" })).toBeVisible();
    await expect(canvas.getByText("Pixel 7a, Android 16")).toBeVisible();
    await expect(canvas.getByText("Computer: workshop")).toBeVisible();
  },
};

export const Emulator: Story = {
  args: {
    phone: factory_phone({
      name: "emulator-17",
      emulator: "17",
      status: "Starting",
      tone: "busy",
      facts: null,
      battery: null,
    }),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Emulator, Android 17")).toBeVisible();
  },
};

export const Away: Story = {
  args: {
    phone: factory_phone({ status: "Not connected", tone: "off", seen_at: Date.now() - 7_200_000, battery: null }),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Computer: workshop\. Phone last seen/)).toHaveTextContent("2h ago");
  },
};

export const InTrouble: Story = {
  args: {
    phone: factory_phone({
      status: "Could not be cleaned",
      tone: "warn",
      trouble: "Could not be cleaned. Check the phone, then plug it in again or resume it.",
      facts: null,
    }),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/plug it in again/)).toBeVisible();
    await expect(canvas.getByText("A1B2C3D4")).toBeVisible();
  },
};
