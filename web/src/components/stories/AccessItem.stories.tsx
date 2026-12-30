import type { Meta, StoryObj } from "@storybook/react";
import { KeyRoundIcon } from "lucide-react";
import { expect, screen, waitFor, within } from "storybook/test";
import { AccessItem } from "../AccessItem";
import { factory_access, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof AccessItem> = {
  component: AccessItem,
  title: "android-fleet-dashboard/components/AccessItem",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof AccessItem>;

const Default: Story = {
  args: {
    access: factory_access({ key: true, name: "sandbox" }),
    icon: KeyRoundIcon,
    description: "Access key",
    problem: "It cannot read its USB bus.",
    usedAt: 0,
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(/Never used/)).toBeVisible();
    await expect(canvas.getByText("It cannot read its USB bus.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel key: sandbox" }));
    const question = within(await screen.findByRole("alertdialog", { name: "Cancel the key sandbox?" }));
    await userEvent.click(question.getByRole("button", { name: "Cancel key" }));
    await waitFor(() => expect(fixture_api.removeAccess).toHaveBeenCalledWith("access-1"));
  },
};

export { Default as AccessItem };
