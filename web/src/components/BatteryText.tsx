import type { ReactElement } from "react";
import { BatteryChargingIcon, BatteryIcon } from "lucide-react";
import { Text } from "@alexgorbatchev/shadcn";
import type { IPhone } from "../types";

interface IBatteryTextProps {
  battery: NonNullable<IPhone["battery"]>;
}

export function BatteryText({ battery }: IBatteryTextProps): ReactElement {
  const Icon = battery.charging ? BatteryChargingIcon : BatteryIcon;
  return (
    <Text
      size="sm"
      tone="muted"
      tabular
      iconLine="text"
      startEnhancer={<Icon role="img" aria-label={battery.charging ? "Charging" : "Battery"} size="1em" />}
      data-testid="BatteryText"
    >
      {battery.level}%, {(battery.temp / 10).toFixed(1)} °C
    </Text>
  );
}
