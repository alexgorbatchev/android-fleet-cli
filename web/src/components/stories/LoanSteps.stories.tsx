import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { LoanSteps } from "../LoanSteps";
import { fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof LoanSteps> = {
  component: LoanSteps,
  title: "android-fleet-dashboard/components/LoanSteps",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof LoanSteps>;

export const Steps: Story = {
  args: { loan: "loan-1" },
  play: async ({ canvas }) => {
    await expect(await canvas.findAllByTestId("StepItem")).toHaveLength(3);
    await expect(fixture_api.loadSteps).toHaveBeenCalledTimes(1);
  },
};

export const Nothing: Story = {
  args: { loan: "loan-1" },
  decorators: [withApi({ ...fixture_api, loadSteps: async () => ({ steps: [] }) })],
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("Nothing yet.")).toBeVisible();
  },
};
