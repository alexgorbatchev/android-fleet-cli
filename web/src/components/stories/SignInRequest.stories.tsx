import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { SignInRequest } from "../SignInRequest";
import { factory_signIn, fixture_api, fixture_refusingApi } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof SignInRequest> = {
  component: SignInRequest,
  title: "android-fleet-dashboard/components/SignInRequest",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof SignInRequest>;

export const Machine: Story = {
  args: { signIn: factory_signIn(), hasIsolatedPhone: false },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("BCDF-9GHJ")).toBeVisible();
    await expect(canvas.getByText(/you have none like that yet/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Approve as my machine" }));
    await expect(fixture_api.answerSignIn).toHaveBeenCalledWith("BCDF-9GHJ", true, false);
  },
};

export const CloudAgent: Story = {
  args: { signIn: factory_signIn(), hasIsolatedPhone: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Approve as cloud agent" }));
    await expect(fixture_api.answerSignIn).toHaveBeenCalledWith("BCDF-9GHJ", true, true);
  },
};

export const Host: Story = {
  args: { signIn: factory_signIn({ host: true, name: "workshop" }), hasIsolatedPhone: false },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("workshop wants to lend its phones")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Refuse" }));
    await expect(fixture_api.answerSignIn).toHaveBeenCalledWith("BCDF-9GHJ", false, false);
  },
};

export const Failed: Story = {
  args: { signIn: factory_signIn(), hasIsolatedPhone: false },
  decorators: [withApi(fixture_refusingApi)],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Approve as my machine" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent("That code is no longer waiting.");
  },
};
