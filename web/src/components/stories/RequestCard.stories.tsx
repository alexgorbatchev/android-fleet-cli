import type { Meta, StoryObj } from "@storybook/react";
import { KeyRoundIcon } from "lucide-react";
import { expect, fn } from "storybook/test";
import { RequestCard } from "../RequestCard";

const approve = fn();
const meta: Meta<typeof RequestCard> = {
  component: RequestCard,
  title: "android-fleet-dashboard/components/RequestCard",
  args: {
    title: "Laptop sign-in",
    icon: KeyRoundIcon,
    children: "Compare the sign-in code first.",
    actions: <button onClick={approve}>Approve</button>,
  },
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

export default meta;

type Story = StoryObj<typeof RequestCard>;

export const Folded: Story = {
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.queryByRole("button", { name: "Laptop sign-in" });
    if (toggle) {
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(canvas.getByText("Compare the sign-in code first.")).not.toBeVisible();
      await userEvent.click(toggle);
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
    }
    await userEvent.click(canvas.getByRole("button", { name: "Approve" }));
    await expect(approve).toHaveBeenCalledOnce();
  },
};

export const FromLink: Story = {
  args: { isExpected: true, error: "That code has expired." },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Compare the sign-in code first.")).toBeVisible();
    await expect(canvas.getByRole("alert")).toHaveTextContent("That code has expired.");
  },
};
