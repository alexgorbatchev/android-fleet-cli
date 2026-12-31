import type { IPhone } from "../types";

/** A length of time, such as "1h 30m", spelled the way the library spells how long ago something was. */
export function formatSpan(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1_000));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const rest = minutes % 60;
  return rest === 0 ? `${Math.floor(minutes / 60)}h` : `${Math.floor(minutes / 60)}h ${rest}m`;
}

/** The phone's model and Android version, or its serial number until it was read. */
export function describePhone({ emulator, facts, serial }: IPhone): string {
  if (emulator) return `Emulator, Android ${emulator}`;
  return facts ? `${facts.model}, Android ${facts.android}` : serial;
}

/** A feature's name without the prefix most of them share. */
export function shortenFeature(feature: string): string {
  return feature.replace(/^android\.(hardware|software)\./, "");
}
