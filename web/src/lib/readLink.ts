import type { ILink } from "../types";

/** The sign-in code in the link that opened the page, and the address without it, so that a reload does not bring it up again. */
export function readLink(href: string): ILink {
  const url = new URL(href);
  const code = url.searchParams.get("code") ?? undefined;
  url.searchParams.delete("code");
  return { code, address: url.href };
}
