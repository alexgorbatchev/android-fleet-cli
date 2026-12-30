import type { Meta, StoryObj } from "@storybook/react";
import { expect, screen, waitFor } from "storybook/test";
import { NewPhoneItem } from "../NewPhoneItem";
import { fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof NewPhoneItem> = {
  component: NewPhoneItem,
  title: "android-fleet-dashboard/components/NewPhoneItem",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof NewPhoneItem>;

export const Ready: Story = {
  args: { phone: { serial: "S9", model: "Pixel 9 Pro", machine: "workshop", link: "online" } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add to fleet" }));
    await expect(await screen.findByRole("textbox", { name: "Name" })).toHaveValue("pixel-9-pro");
    await userEvent.click(screen.getByRole("button", { name: "Add phone" }));
    await waitFor(() => expect(fixture_api.addPhone).toHaveBeenCalledWith("S9", "pixel-9-pro"));
  },
};

export const NotTrusted: Story = {
  args: { phone: { serial: "S9", model: "", machine: "workshop", link: "unauthorized" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Always allow from this computer/)).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};

export const NoPermission: Story = {
  args: { phone: { serial: "S9", model: "", machine: "workshop", link: "no_permission" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/host setup/)).toBeVisible();
  },
};

export const Silent: Story = {
  args: { phone: { serial: "S9", model: "", machine: "workshop", link: "offline" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/does not answer/)).toBeVisible();
  },
};
