import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { LoanSheet } from "../LoanSheet";
import { factory_loan, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof LoanSheet> = {
  component: LoanSheet,
  title: "android-fleet-dashboard/components/LoanSheet",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof LoanSheet>;

export const Active: Story = {
  args: { loan: factory_loan(), isOpen: true, onOpenChange: fn() },
  play: async ({ userEvent }) => {
    await waitFor(() => expect(screen.getByText("11 passed, 1 failed")).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "End loan" }));
    const question = within(await screen.findByRole("alertdialog", { name: "End this loan?" }));
    await userEvent.click(question.getByRole("button", { name: "End loan" }));
    await waitFor(() => expect(fixture_api.endLoan).toHaveBeenCalledWith("loan-1"));
  },
};

export const Ended: Story = {
  args: {
    loan: factory_loan({
      state: "ended",
      status: "Returned",
      tone: "good",
      ended_at: factory_loan().granted_at + 90_000,
    }),
    isOpen: true,
    onOpenChange: fn(),
  },
  play: async () => {
    await expect(await screen.findByLabelText("About this loan")).toHaveTextContent("Had it for2m");
    await expect(screen.queryByRole("button", { name: "End loan" })).toBeNull();
  },
};

export const InHand: Story = {
  args: {
    loan: factory_loan({ taken: true, status: "Used by the owner", due_at: 0 }),
    isOpen: true,
    onOpenChange: fn(),
  },
  play: async ({ userEvent }) => {
    await userEvent.click(await screen.findByRole("button", { name: "Finish" }));
    const question = within(await screen.findByRole("alertdialog", { name: "Finish using the phone?" }));
    await waitFor(() => expect(question.getByText("It is cleaned and can be borrowed again.")).toBeVisible());
    await expect(screen.queryByText("Due back")).toBeNull();
  },
};
