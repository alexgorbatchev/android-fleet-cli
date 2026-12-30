import type { Meta, StoryObj } from "@storybook/react";
import { expect, screen, waitFor } from "storybook/test";
import { LoanLink } from "../LoanLink";
import { factory_loan, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof LoanLink> = {
  component: LoanLink,
  title: "android-fleet-dashboard/components/LoanLink",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof LoanLink>;

export const Active: Story = {
  args: { loan: factory_loan() },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(/due back/)).toHaveTextContent(/in 1[78]m/);
    await userEvent.click(canvas.getByRole("button", { name: "Show loan: Test the new map screen" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Test the new map screen" })).toBeVisible());
  },
};

export const Cleaning: Story = {
  args: { loan: factory_loan({ task: "", state: "cleaning", status: "Cleaning the phone" }) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Show loan: codex" })).toBeVisible();
    await expect(canvas.getByText("cleaning the phone")).toBeVisible();
  },
};
