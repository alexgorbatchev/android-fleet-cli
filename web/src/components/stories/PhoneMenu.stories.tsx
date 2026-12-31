import type { Meta, StoryObj } from "@storybook/react";
import { expect, screen, waitFor } from "storybook/test";
import { PhoneMenu } from "../PhoneMenu";
import { factory_phone, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof PhoneMenu> = {
  component: PhoneMenu,
  title: "android-fleet-dashboard/components/PhoneMenu",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof PhoneMenu>;

export const PauseAndPicture: Story = {
  args: { phone: factory_phone() },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Actions for pixel-7a" });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("menuitem", { name: "Pause lending" }));
    await expect(fixture_api.pausePhone).toHaveBeenCalledWith("A1B2C3D4", true);
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("menuitem", { name: "New picture" }));
    await expect(fixture_api.takePicture).toHaveBeenCalledWith("A1B2C3D4");
  },
};

export const Emulator: Story = {
  args: { phone: factory_phone({ name: "emulator-17", emulator: "17" }) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Actions for emulator-17" }));
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Details" })).toBeVisible());
    const items = screen.getAllByRole("menuitem").map((item) => item.textContent);
    await expect(items).toEqual(["Details", "New picture"]);
  },
};

export const Resume: Story = {
  args: { phone: factory_phone({ paused: true }) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Actions for pixel-7a" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Resume lending" }));
    await expect(fixture_api.pausePhone).toHaveBeenCalledWith("A1B2C3D4", false);
  },
};

export const Rename: Story = {
  args: { phone: factory_phone() },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Actions for pixel-7a" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Rename" }));
    const name = await screen.findByRole("textbox", { name: "Name" });
    await userEvent.clear(name);
    await userEvent.type(name, "bench{Enter}");
    await waitFor(() => expect(fixture_api.renamePhone).toHaveBeenCalledWith("A1B2C3D4", "bench"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};

export const Remove: Story = {
  args: { phone: factory_phone() },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Actions for pixel-7a" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Remove from fleet" }));
    await userEvent.click(await screen.findByRole("button", { name: "Remove phone" }));
    await waitFor(() => expect(fixture_api.removePhone).toHaveBeenCalledWith("A1B2C3D4"));
  },
};

export const Details: Story = {
  args: { phone: factory_phone() },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Actions for pixel-7a" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Details" }));
    await waitFor(() => expect(screen.getByRole("treeitem", { name: "nfc" })).toBeVisible());
  },
};
