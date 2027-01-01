import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, screen, within } from "storybook/test";
import { TakeOverDialog as Component } from "../TakeOverDialog";
import { factory_loan, factory_phone } from "./fixtures";

const meta: Meta<typeof Component> = {
  component: Component,
  title: "android-fleet-dashboard/components/TakeOverDialog",
  args: { phone: factory_phone(), loan: factory_loan(), onTakeOver: fn(async () => undefined), onClose: fn() },
};

export default meta;

type Story = StoryObj<typeof Component>;

const Default: Story = {
  play: async ({ args, userEvent }) => {
    const dialog = within(await screen.findByRole("dialog", { name: "Take over pixel-7a?" }));
    await expect(dialog.getByText(/codex’s loan “Test the new map screen”/)).toBeVisible();
    const reason = dialog.getByLabelText("Reason", { exact: true });
    await userEvent.type(reason, "   ");
    await expect(dialog.getByRole("button", { name: "Take over" })).toBeDisabled();
    await userEvent.clear(reason);
    await userEvent.type(reason, "Check the display");
    await userEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    await expect(args.onTakeOver).not.toHaveBeenCalled();
    await expect(args.onClose).toHaveBeenCalled();
  },
};

export { Default as TakeOverDialog };
