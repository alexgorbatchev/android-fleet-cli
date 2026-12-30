import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { StepItem } from "../StepItem";
import { factory_step, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof StepItem> = {
  component: StepItem,
  title: "android-fleet-dashboard/components/StepItem",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof StepItem>;

export const Failed: Story = {
  args: {
    loan: "loan-1",
    step: factory_step({
      status: "11 passed, 1 failed",
      tone: "warn",
      error: "It ended early.",
      failures: ["MapTest#zooms: expected 3 but was 2"],
    }),
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("MapTest#zooms: expected 3 but was 2")).toBeVisible();
    await expect(canvas.getByText("2m")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Show output of step 1: Run the tests" }));
    await expect(await canvas.findByText("OK (12 tests)")).toBeVisible();
  },
};

export const Picture: Story = {
  args: { loan: "loan-1", step: factory_step({ title: "Take a screenshot", has_output: false, has_picture: true }) },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("img", { name: "Screenshot from step 1" })).toBeVisible();
  },
};
