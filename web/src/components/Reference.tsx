import type { ReactElement } from "react";

interface IReferenceProps {
  text: string;
}

/** Only these open something; any other text, a script address above all, stays text. */
const LINK = /^(https?|t3-thread):\/\/\S+$/i;

/** The work a phone is used for: a link when it is an address, or else as it was written. */
export function Reference({ text }: IReferenceProps): ReactElement {
  if (!LINK.test(text)) return <span data-testid="Reference">{text}</span>;
  return (
    <a
      href={text}
      target="_blank"
      rel="noreferrer"
      className="text-primary underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      data-testid="Reference"
    >
      {text}
    </a>
  );
}
