import type { Meta, StoryObj } from "@storybook/react";
import { expect, screen, waitFor } from "storybook/test";
import { LoanItem } from "../LoanItem";
import { factory_loan, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof LoanItem> = {
  component: LoanItem,
  title: "android-fleet-dashboard/components/LoanItem",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof LoanItem>;

const Default: Story = {
  args: { loan: factory_loan({ state: "waiting", status: "Waiting for a phone", tone: "off", phone: "", place: 2 }) },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("Waiting for a phone, number 2 in line")).toBeVisible();
    await expect(canvas.getByText(/wants arm64-v8a, nfc/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("button", { name: "Take out of line" })).toBeVisible());
  },
};

export { Default as LoanItem };
