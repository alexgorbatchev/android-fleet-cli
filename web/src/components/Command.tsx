import type { ReactElement } from "react";

interface ICommandProps {
  children: string;
}

/** Something to type into a terminal, set apart from the sentence around it. */
export function Command({ children }: ICommandProps): ReactElement {
  return (
    <code className="rounded-sm bg-muted px-1 whitespace-nowrap text-foreground" data-testid="Command">
      {children}
    </code>
  );
}
