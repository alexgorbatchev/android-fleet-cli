import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn } from "storybook/test";
import { LiveControls } from "../LiveControls";
import { factory_loan } from "./fixtures";

const meta: Meta<typeof LiveControls> = {
  component: LiveControls,
  title: "android-fleet-dashboard/components/LiveControls",
  args: { act: fn(), children: "Phone screen" },
};

export default meta;

type Story = StoryObj<typeof LiveControls>;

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
    await expect(field).toHaveFocus();
    await userEvent.type(field, "hello");
    await userEvent.click(hide);
    await expect(canvas.queryByRole("textbox", typingField)).toBeNull();
    await userEvent.click(type);
    await expect(field).toHaveValue("hello");
    await userEvent.type(field, "{Enter}");
    await expect(args.act).toHaveBeenLastCalledWith({ kind: "text", text: "hello" });
    await expect(field).toHaveValue("");
  },
};
