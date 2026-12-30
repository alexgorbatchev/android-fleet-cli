import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { StepOutput } from "../StepOutput";
import { fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof StepOutput> = {
  component: StepOutput,
  title: "android-fleet-dashboard/components/StepOutput",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof StepOutput>;

export const Cut: Story = {
  args: { loan: "loan-1", step: 1 },
  decorators: [withApi({ ...fixture_api, loadOutput: async () => ({ text: "the end", isCut: true }) })],
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("the end")).toBeVisible();
    await expect(canvas.getByText("Only the end is shown.")).toBeVisible();
  },
};

export const Silent: Story = {
  args: { loan: "loan-1", step: 1 },
  decorators: [withApi({ ...fixture_api, loadOutput: async () => ({ text: "", isCut: false }) })],
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("It printed nothing.")).toBeVisible();
  },
};
