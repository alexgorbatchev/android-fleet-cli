import { createContext } from "react";
import type { IFleet, IFleetApi } from "../types";

export type Ask = (api: IFleetApi) => Promise<IFleet>;

interface IFleetActions {
  api: IFleetApi;
  /** Asks for a change and shows its result at once. The caller shows a failure. */
  change: (ask: Ask) => Promise<void>;
  /** The same for a control with no place of its own to show a failure: the page shows it. */
  attempt: (ask: Ask) => void;
}

export const FleetContext = createContext<IFleetActions | null>(null);
