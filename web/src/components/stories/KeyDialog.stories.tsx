import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, screen, waitFor } from "storybook/test";
import { KeyDialog } from "../KeyDialog";
import { fixture_api, fixture_refusingApi } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof KeyDialog> = {
  component: KeyDialog,
  title: "android-fleet-dashboard/components/KeyDialog",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof KeyDialog>;

export const Made: Story = {
  args: { onClose: fn() },
  play: async ({ args, userEvent }) => {
    await userEvent.type(await screen.findByRole("textbox", { name: "Name" }), "sandbox{Enter}");
    await waitFor(() => expect(screen.getByText("fleet-key-example")).toBeVisible());
    await expect(screen.getByRole("button", { name: "Copy key" })).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    await expect(args.onClose).toHaveBeenCalled();
  },
};

export const Refused: Story = {
  args: { onClose: fn() },
  decorators: [withApi(fixture_refusingApi)],
  play: async ({ userEvent }) => {
    await userEvent.type(await screen.findByRole("textbox", { name: "Name" }), "sandbox{Enter}");
    await waitFor(() => expect(screen.getByText("Another key has that name.")).toBeVisible());
  },
};
