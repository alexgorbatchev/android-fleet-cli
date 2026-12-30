import type { Meta, StoryObj } from "@storybook/react";
import { expect, screen } from "storybook/test";
import { RequestError } from "../../lib/RequestError";
import { FleetApp } from "../FleetApp";
import { factory_fleet, factory_store, fixture_api, fixture_refusingApi } from "./fixtures";

const meta: Meta<typeof FleetApp> = {
  component: FleetApp,
  title: "android-fleet-dashboard/components/FleetApp",
};

export default meta;

type Story = StoryObj<typeof FleetApp>;

export const Populated: Story = {
  args: { api: fixture_api, store: factory_store(factory_fleet()) },
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByRole("region", { name: "pixel-7a" })).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Loans" }));
    await expect(await canvas.findByTestId("LoansPanel")).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Access" }));
    await expect(await canvas.findByTestId("AccessPanel")).toBeVisible();
  },
};

export const Unreachable: Story = {
  args: { api: fixture_api, store: factory_store(new RequestError("The server is not responding."), factory_fleet()) },
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("The server is not responding.");
    await userEvent.click(canvas.getByRole("button", { name: /retry|try again/i }));
    await expect(await canvas.findByRole("region", { name: "pixel-7a" })).toBeVisible();
  },
};

export const LostConnection: Story = {
  args: { api: fixture_api, store: factory_store(factory_fleet(), new RequestError("The server is not responding.")) },
  play: async ({ args, canvas }) => {
    await canvas.findByRole("region", { name: "pixel-7a" });
    await args.store.refetch();
    await expect(await canvas.findByText(/What you see is from the last update/)).toBeVisible();
  },
};

export const RefusedChange: Story = {
  args: { api: fixture_refusingApi, store: factory_store(factory_fleet()) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Actions for pixel-9" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Pause lending" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent("There is no such phone.");
  },
};
