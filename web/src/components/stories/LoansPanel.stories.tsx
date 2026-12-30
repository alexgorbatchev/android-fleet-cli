import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { LoansPanel } from "../LoansPanel";
import { factory_fleet, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof LoansPanel> = {
  component: LoansPanel,
  title: "android-fleet-dashboard/components/LoansPanel",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof LoansPanel>;

export const Populated: Story = {
  args: { loans: factory_fleet().loans },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: "Now" })).toHaveTextContent("Test the new map screen");
    await expect(canvas.getByRole("region", { name: "Earlier" })).toHaveTextContent("Returned");
  },
};

export const Empty: Story = {
  args: { loans: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("No loans yet")).toBeVisible();
  },
};
