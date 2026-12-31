import type { Meta, StoryObj } from "@storybook/react";
import { expect, screen, waitFor } from "storybook/test";
import { AccessPanel } from "../AccessPanel";
import { factory_access, factory_fleet, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof AccessPanel> = {
  component: AccessPanel,
  title: "android-fleet-dashboard/components/AccessPanel",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof AccessPanel>;

export const Populated: Story = {
  args: {
    fleet: factory_fleet({
      access: [
        factory_access({ id: "h1", name: "workshop", host: true }),
        factory_access({ id: "h2", name: "attic", host: true }),
        factory_access(),
        factory_access({ id: "a2", name: "cloud", outside: true }),
        factory_access({ id: "a3", name: "sandbox", outside: true, key: true }),
      ],
      machines: [
        {
          name: "workshop",
          online: true,
          version: "0.1.0",
          seen_at: 0,
          error: "",
          emulators: "up to 2 at once, Android 17, 16",
        },
      ],
    }),
  },
  play: async ({ canvas, userEvent }) => {
    const machines = canvas.getByRole("region", { name: "Machines with phones" });
    await expect(machines).toHaveTextContent("Connected, version 0.1.0. Emulators: up to 2 at once, Android 17, 16");
    await expect(machines).toHaveTextContent("Not connected. Never used");
    const borrowers = canvas.getByRole("region", { name: "Borrowers" });
    await expect(borrowers).toHaveTextContent("Your machine, every phone");
    await expect(borrowers).toHaveTextContent("Cloud agent, only phones that cannot reach your home network");
    await userEvent.click(canvas.getByRole("button", { name: "Make an access key" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Make an access key" })).toBeVisible());
  },
};

export const Empty: Story = {
  args: { fleet: factory_fleet({ access: [], machines: [] }) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Nobody yet")).toBeVisible();
  },
};
