import { use, type ContextType } from "react";
import { FleetContext } from "../lib/FleetContext";

export function useFleetActions(): NonNullable<ContextType<typeof FleetContext>> {
  const actions = use(FleetContext);
  if (!actions) throw new Error("useFleetActions needs a FleetContext above it");
  return actions;
}
