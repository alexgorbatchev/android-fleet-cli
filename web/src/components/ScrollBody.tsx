import type { ReactElement, ReactNode } from "react";

interface IScrollBodyProps {
  children: ReactNode;
  /** A dialog has its own padding; a sheet has not. */
  isPadded?: boolean;
}

/** The part of a dialog or sheet that scrolls, so that its title and buttons stay in view. */
export function ScrollBody({ children, isPadded = false }: IScrollBodyProps): ReactElement {
  return (
    <div
      className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${isPadded ? "px-panel pb-panel" : ""}`}
      data-testid="ScrollBody"
    >
      {children}
    </div>
  );
}
