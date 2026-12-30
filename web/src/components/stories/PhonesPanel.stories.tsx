import type { Meta, StoryObj } from "@storybook/react";
import { expect, screen, waitFor } from "storybook/test";
import { PhonesPanel } from "../PhonesPanel";
import { factory_fleet, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof PhonesPanel> = {
  component: PhonesPanel,
  title: "android-fleet-dashboard/components/PhonesPanel",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof PhonesPanel>;

export const Populated: Story = {
  args: {
    fleet: factory_fleet({ new_phones: [{ serial: "S9", model: "Pixel 9", machine: "workshop", link: "online" }] }),
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByTestId("PhoneCard")).toHaveLength(2);
    await expect(canvas.getByText("New phone: Pixel 9")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Connect a phone" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Connect a phone" })).toBeVisible());
  },
};

export const Empty: Story = {
  args: { fleet: factory_fleet({ phones: [] }) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("No phones yet")).toBeVisible();
  },
};
