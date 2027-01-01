import type { ReactElement } from "react";
import { CircleCheckIcon, CircleDashedIcon, CircleDotIcon, TriangleAlertIcon, type LucideIcon } from "lucide-react";
import { Text, type TextSize, type TextTone } from "@alexgorbatchev/shadcn";
import type { Tone } from "../types";

interface IToneLabelProps {
  tone: Tone;
  children: string;
  size?: TextSize;
  /** A chip stands out on its own; plain text belongs to the lines around it. */
  variant?: "text" | "chip";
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

const CHIPS: Record<Tone, string> = {
  good: "border-success/40 bg-[color-mix(in_oklab,var(--success)_10%,var(--card))]",
  busy: "border-primary/40 bg-[color-mix(in_oklab,var(--primary)_10%,var(--card))]",
  warn: "border-warning/40 bg-[color-mix(in_oklab,var(--warning)_10%,var(--card))]",
  off: "border-border bg-card",
};

/** A state in the server's words, with an icon for its kind. */
export function ToneLabel({
  tone,
  children,
  size = "sm",
  variant = "text",
  truncate,
  icon,
}: IToneLabelProps): ReactElement {
  const Icon = icon ?? ICONS[tone];
  return (
    <span
      className={`inline-flex min-w-0 max-w-full ${variant === "chip" ? `rounded-sm border px-2 py-0.5 ${CHIPS[tone]}` : ""}`}
      data-testid="ToneLabel"
      data-tone={tone}
    >
      <Text
        render={<span />}
        size={size}
        truncate={truncate}
        tone={TONES[tone]}
        iconLine="text"
        startEnhancer={<Icon aria-hidden="true" size="1em" />}
      >
        {children}
      </Text>
    </span>
  );
}
