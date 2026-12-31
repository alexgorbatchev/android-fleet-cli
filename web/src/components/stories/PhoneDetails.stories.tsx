import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { PhoneDetails } from "../PhoneDetails";
import { factory_phone, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof PhoneDetails> = {
  component: PhoneDetails,
  title: "android-fleet-dashboard/components/PhoneDetails",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof PhoneDetails>;

export const Known: Story = {
  args: { phone: factory_phone({ isolated: true }), isOpen: true, onOpenChange: fn() },
  play: async () => {
    const dialog = within(await screen.findByRole("dialog", { name: "pixel-7a" }));
    await waitFor(() => expect(dialog.getByText("Mali-G710")).toBeVisible());
    await waitFor(() => expect(dialog.getByText("Allowed")).toBeVisible());
    await expect(dialog.getByRole("treeitem", { name: "nfc" })).toBeVisible();
  },
};

export const NotReadYet: Story = {
  args: { phone: factory_phone({ facts: null, shot_at: 0 }), isOpen: true, onOpenChange: fn() },
  play: async () => {
    await waitFor(() => expect(screen.getByText("The rest is read when the phone comes online.")).toBeVisible());
  },
};
