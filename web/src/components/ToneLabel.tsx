import type { ReactElement } from "react";
import { CircleCheckIcon, CircleDashedIcon, CircleDotIcon, TriangleAlertIcon, type LucideIcon } from "lucide-react";
import { Text, type TextSize, type TextTone } from "@alexgorbatchev/shadcn";
import type { Tone } from "../types";

interface IToneLabelProps {
  tone: Tone;
  children: string;
  size?: TextSize;
  /** Keeps one line and cuts a longer state short. */
  truncate?: boolean;
  /** Tells apart states of the same tone. */
  icon?: LucideIcon;
}

const ICONS: Record<Tone, LucideIcon> = {
  good: CircleCheckIcon,
  busy: CircleDotIcon,
  warn: TriangleAlertIcon,
  off: CircleDashedIcon,
};

const TONES: Record<Tone, TextTone> = { good: "success", busy: "primary", warn: "warning", off: "muted" };

/** A state in the server's words, with an icon for its kind. */
export function ToneLabel({ tone, children, size = "sm", truncate, icon }: IToneLabelProps): ReactElement {
  const Icon = icon ?? ICONS[tone];
  return (
    <Text
      render={<span />}
      size={size}
      truncate={truncate}
      tone={TONES[tone]}
      iconLine="text"
      startEnhancer={<Icon aria-hidden="true" size="1em" />}
      data-testid="ToneLabel"
      data-tone={tone}
    >
      {children}
    </Text>
  );
}
