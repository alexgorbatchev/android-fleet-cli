import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { ConnectGuide } from "../ConnectGuide";
import { fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof ConnectGuide> = {
  component: ConnectGuide,
  title: "android-fleet-dashboard/components/ConnectGuide",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof ConnectGuide>;

export const NothingPluggedIn: Story = {
  args: { newPhones: [], isOpen: true, onOpenChange: fn() },
  play: async () => {
    const guide = within(await screen.findByRole("dialog", { name: "Connect a phone" }));
    await expect(guide.getAllByRole("img", { name: "Not done yet" })).toHaveLength(2);
  },
};

export const PluggedIn: Story = {
  args: {
    newPhones: [{ serial: "S9", model: "Pixel 9", machine: "workshop", link: "online" }],
    isOpen: true,
    onOpenChange: fn(),
  },
  play: async () => {
    const guide = within(await screen.findByRole("dialog", { name: "Connect a phone" }));
    await expect(guide.getAllByRole("img", { name: "Done" })).toHaveLength(2);
    await waitFor(() => expect(guide.getByRole("button", { name: "Add to fleet" })).toBeVisible());
  },
};
