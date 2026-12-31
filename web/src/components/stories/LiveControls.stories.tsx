import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { LiveControls } from "../LiveControls";
import { factory_loan, factory_phone, fixture_api, fixture_refusingApi } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof LiveControls> = {
  component: LiveControls,
  title: "android-fleet-dashboard/components/LiveControls",
  args: { phone: factory_phone(), act: fn(), onFailure: fn() },
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof LiveControls>;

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

export const GettingReady: Story = {
  args: { loan: factory_loan({ taken: true, state: "preparing" }) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Getting the phone ready for you");
  },
};

export const InHand: Story = {
  args: { loan: factory_loan({ taken: true, status: "Used by the owner", due_at: 0 }) },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Home" }));
    await expect(args.act).toHaveBeenLastCalledWith({ kind: "key", key: 3 });
    const type = canvas.getByRole("button", { name: /^Type$/ });
    const typingField = { name: "Type on the phone" };
    await expect(type).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("textbox", typingField)).toBeNull();
    await userEvent.click(type);
    const hide = canvas.getByRole("button", { name: "Hide typing" });
    const field = canvas.getByRole("textbox", typingField);
    await expect(hide).toHaveAttribute("aria-expanded", "true");
    await userEvent.type(field, "hello");
    await userEvent.click(hide);
    await expect(canvas.queryByRole("textbox", typingField)).toBeNull();
    await userEvent.click(type);
    await expect(field).toHaveValue("hello");
    await userEvent.type(field, "{Enter}");
    await expect(args.act).toHaveBeenLastCalledWith({ kind: "text", text: "hello" });
    await expect(field).toHaveValue("");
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
