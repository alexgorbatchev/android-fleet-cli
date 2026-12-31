import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { LiveHandover } from "../LiveHandover";
import { factory_loan, factory_phone, fixture_api, fixture_refusingApi } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof LiveHandover> = {
  component: LiveHandover,
  title: "android-fleet-dashboard/components/LiveHandover",
  args: { phone: factory_phone(), act: fn(), onFailure: fn() },
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof LiveHandover>;

export const Lent: Story = {
  args: { loan: factory_loan() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Take over" }));
    const dialog = within(await screen.findByRole("alertdialog", { name: "Take over pixel-7a?" }));
    await userEvent.click(dialog.getByRole("button", { name: "Take over" }));
    await waitFor(() => expect(args.act).toHaveBeenCalledWith({ kind: "key", key: 224 }));
    await expect(fixture_api.takeOver).toHaveBeenCalledWith("A1B2C3D4");
  },
};

export const Free: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Use this phone" }));
    await waitFor(() => expect(args.act).toHaveBeenCalledWith({ kind: "key", key: 224 }));
  },
};

export const Refused: Story = {
  decorators: [withApi(fixture_refusingApi)],
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Use this phone" }));
    await waitFor(() => expect(args.onFailure).toHaveBeenLastCalledWith("pixel-7a is not connected."));
    await expect(args.act).not.toHaveBeenCalled();
  },
};

export const Finishing: Story = {
  args: { loan: factory_loan({ taken: true, status: "Used by the owner", due_at: 0 }) },
  play: async ({ canvas, userEvent }) => {
    const confirmation = { name: "Finish using pixel-7a?" };
    await userEvent.click(canvas.getByRole("button", { name: "Finish" }));
    const dialog = within(await screen.findByRole("alertdialog", confirmation));
    await expect(fixture_api.endLoan).not.toHaveBeenCalled();
    await userEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog", confirmation)).toBeNull());
    await expect(fixture_api.endLoan).not.toHaveBeenCalled();
    await userEvent.click(await canvas.findByRole("button", { name: "Finish" }));
    const reopened = within(await screen.findByRole("alertdialog", confirmation));
    await userEvent.click(reopened.getByRole("button", { name: "Finish" }));
    await waitFor(() => expect(fixture_api.endLoan).toHaveBeenCalledWith("loan-1"));
  },
};

export const Cleaning: Story = {
  args: { loan: factory_loan({ state: "cleaning" }) },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Take over" })).toBeNull();
  },
};
