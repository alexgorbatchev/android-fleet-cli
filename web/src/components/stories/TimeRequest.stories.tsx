import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { TimeRequest } from "../TimeRequest";
import { factory_loan, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof TimeRequest> = {
  component: TimeRequest,
  title: "android-fleet-dashboard/components/TimeRequest",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof TimeRequest>;

export const Allow: Story = {
  args: { loan: factory_loan(), ask: { ms: 7_200_000, why: "A soak test", state: "waiting" } },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("codex wants to keep pixel-7a for 2h")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Allow 2h" }));
    await expect(fixture_api.answerLoan).toHaveBeenCalledWith("loan-1", true);
  },
};

export const Refuse: Story = {
  args: { loan: factory_loan({ phone: "" }), ask: { ms: 5_400_000, why: "", state: "waiting" } },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("codex wants a phone for 1h 30m")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Keep the 30m limit" }));
    await expect(fixture_api.answerLoan).toHaveBeenCalledWith("loan-1", false);
  },
};
