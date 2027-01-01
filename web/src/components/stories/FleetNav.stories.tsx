import type { Meta, StoryObj } from "@storybook/react";
import { Tabs, TabsContent } from "@alexgorbatchev/shadcn";
import { expect } from "storybook/test";
import { FleetNav as Component } from "../FleetNav";

const meta: Meta<typeof Component> = {
  component: Component,
  title: "android-fleet-dashboard/components/FleetNav",
  decorators: [
    (Story) => (
      <Tabs defaultValue="phones">
        <Story />
        <TabsContent value="phones">Phone cards</TabsContent>
        <TabsContent value="loans">Loan rows</TabsContent>
        <TabsContent value="access">Access keys</TabsContent>
      </Tabs>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof Component>;

const Default: Story = {
  args: { loanCount: 3 },
  play: async ({ canvas, userEvent }) => {
    const phones = canvas.getByRole("tab", { name: "Phones" });
    const loans = canvas.getByRole("tab", { name: "Loans" });
    await expect(phones).toHaveAttribute("aria-selected", "true");
    await expect(loans).toHaveTextContent("3");
    phones.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(loans).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("Loan rows")).toBeVisible();
  },
};

export { Default as FleetNav };
