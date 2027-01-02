import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { LivePhone } from "../LivePhone";
import { factory_loan, factory_phone, fixture_api, fixture_refusingApi } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof LivePhone> = {
  component: LivePhone,
  title: "android-fleet-dashboard/components/LivePhone",
  args: { isOpen: true, onOpenChange: fn() },
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof LivePhone>;

export const Watching: Story = {
  args: { phone: factory_phone({ status: "On loan", tone: "busy" }), loan: factory_loan() },
  play: async ({ args, userEvent }) => {
    const popup = await screen.findByRole("dialog", { name: "pixel-7a" });
    await expect(popup).toHaveAccessibleDescription("On loan");
    const dialog = within(popup);
    await waitFor(() => expect(dialog.getByRole("img", { name: "Live screen of pixel-7a" })).toBeVisible());
    await waitFor(() => expect(dialog.queryByText("Connecting…")).toBeNull());
    const close = dialog.getByRole("button", { name: "Close" });
    await expect(close).toHaveTextContent("Close");
    await userEvent.click(close);
    await expect(args.onOpenChange).toHaveBeenCalled();
  },
};

export const LostWhileInHand: Story = {
  args: {
    phone: factory_phone({ status: "Used by the owner", tone: "busy" }),
    loan: factory_loan({ taken: true, due_at: 0 }),
  },
  decorators: [withApi(fixture_refusingApi)],
  play: async ({ userEvent }) => {
    const dialog = within(await screen.findByRole("dialog", { name: "pixel-7a" }));
    const phone = dialog.getByRole("application", { name: /Screen of pixel-7a/ });
    await waitFor(() => expect(phone).toHaveFocus());
    if (!(phone instanceof HTMLCanvasElement)) throw new Error("The live picture belongs on a canvas");
    const controls = dialog.getByRole("group", { name: "Phone controls" });
    const close = dialog.getByRole("button", { name: "Close" });
    const title = dialog.getByRole("heading", { name: "pixel-7a" });
    const header = close.closest("header");
    if (!header) throw new Error("Close belongs in the live header");
    await waitFor(async () => {
      const picture = phone.getBoundingClientRect();
      await expect(header.getBoundingClientRect().left).toBeCloseTo(picture.left);
      await expect(header.getBoundingClientRect().right).toBeCloseTo(picture.right);
      await expect(controls.getBoundingClientRect().left).toBeCloseTo(picture.left);
      await expect(controls.getBoundingClientRect().right).toBeCloseTo(picture.right);
      const inset = Math.max(0, (picture.width - (picture.height * phone.width) / phone.height) / 2);
      await expect(title.getBoundingClientRect().left).toBeCloseTo(picture.left + inset, 0);
      await expect(close.getBoundingClientRect().right).toBeCloseTo(picture.right - inset, 0);
    });
    const phoneKeys = within(controls);
    const centerOf = (button: HTMLElement): number => {
      const { x, width } = button.getBoundingClientRect();
      return x + width / 2;
    };
    await expect(controls.getBoundingClientRect().top).toBeGreaterThanOrEqual(phone.getBoundingClientRect().bottom);
    await expect(centerOf(dialog.getByRole("button", { name: "Finish" }))).toBeCloseTo(
      centerOf(phoneKeys.getByRole("button", { name: "Power" })),
    );
    await expect(centerOf(dialog.getByRole("button", { name: "Close" }))).toBeCloseTo(
      centerOf(phoneKeys.getByRole("button", { name: /^Type$/ })),
    );
    await userEvent.click(dialog.getByRole("button", { name: "Back" }));
    const alert = await dialog.findByRole("alert");
    await expect(alert).toHaveTextContent("Take over the phone before you use it.");
    await userEvent.click(within(alert).getByRole("button", { name: "Dismiss" }));
    await expect(dialog.queryByRole("alert")).toBeNull();
  },
};
