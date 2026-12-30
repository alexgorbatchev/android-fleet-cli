import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { Requests } from "../Requests";
import { factory_fleet, factory_loan, factory_signIn, fixture_api } from "./fixtures";
import { withApi } from "./helpers";

const meta: Meta<typeof Requests> = {
  component: Requests,
  title: "android-fleet-dashboard/components/Requests",
  decorators: [withApi(fixture_api)],
};

export default meta;

type Story = StoryObj<typeof Requests>;

export const Waiting: Story = {
  args: {
    fleet: factory_fleet({
      sign_ins: [factory_signIn({ code: "AAAA-AAAA", name: "other" }), factory_signIn()],
      loans: [factory_loan({ ask: { ms: 7_200_000, why: "A soak test", state: "waiting" } })],
    }),
    code: "BCDF-9GHJ",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("group")[0]).toHaveTextContent("laptop wants to borrow phones");
    await expect(canvas.getByTestId("TimeRequest")).toBeVisible();
  },
};

export const StaleLink: Story = {
  args: { fleet: factory_fleet(), code: "GONE-GONE" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("This sign-in link no longer works")).toBeVisible();
  },
};

export const Nothing: Story = {
  args: { fleet: factory_fleet() },
  play: async ({ canvas }) => {
    await expect(canvas.queryByTestId("Requests")).toBeNull();
  },
};
