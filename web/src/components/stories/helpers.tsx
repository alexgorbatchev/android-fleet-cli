import type { ReactElement } from "react";
import type { Decorator } from "@storybook/react";
import { FleetContext, type Ask } from "../../lib/FleetContext";
import type { IFleetApi } from "../../types";

/** Gives a component a server to talk to, without the page around it. */
export function withApi(api: IFleetApi): Decorator {
  const change = async (ask: Ask): Promise<void> => void (await ask(api));
  const attempt = (ask: Ask): void => void ask(api);
  return (Story): ReactElement => (
    <FleetContext value={{ api, change, attempt }}>
      <Story />
    </FleetContext>
  );
}
