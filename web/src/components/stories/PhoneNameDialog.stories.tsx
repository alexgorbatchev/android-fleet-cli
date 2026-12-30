import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, screen, waitFor } from "storybook/test";
import { RequestError } from "../../lib/RequestError";
import { PhoneNameDialog } from "../PhoneNameDialog";

const meta: Meta<typeof PhoneNameDialog> = {
  component: PhoneNameDialog,
  title: "android-fleet-dashboard/components/PhoneNameDialog",
};

export default meta;

type Story = StoryObj<typeof PhoneNameDialog>;

const Default: Story = {
  args: {
    title: "Rename pixel-7a",
    initialName: "pixel-7a",
    submitLabel: "Rename",
    onSave: fn(() => Promise.reject(new RequestError("Another phone has that name."))),
    onClose: fn(),
  },
  play: async ({ args, userEvent }) => {
    await userEvent.click(await screen.findByRole("button", { name: "Rename" }));
    await waitFor(() => expect(screen.getByText("Another phone has that name.")).toBeVisible());
    await expect(args.onClose).not.toHaveBeenCalled();
  },
};

export { Default as PhoneNameDialog };
