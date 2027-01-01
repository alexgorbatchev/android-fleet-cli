import { useId, useState, type ReactElement, type ReactNode } from "react";
import { ChevronDownIcon, ChevronUpIcon, type LucideIcon } from "lucide-react";
import { IconSlot, Text, useMediaQuery } from "@alexgorbatchev/shadcn";

interface IRequestCardProps {
  title: string;
  icon: LucideIcon;
  /** The answers, the usual one first. */
  actions: ReactNode;
  /** Why the last answer did not get through. */
  error?: string;
  /** Unfolds it from the start in a narrow window. */
  isExpected?: boolean;
  children: ReactNode;
}

/**
 * One question for the owner, with its answers. A narrow window folds it to its title, so that the questions do not
 * push the page itself out of view.
 */
export function RequestCard({
  title,
  icon: Icon,
  actions,
  error,
  isExpected = false,
  children,
}: IRequestCardProps): ReactElement {
  const bodyId = useId();
  const isWide = useMediaQuery("(min-width: 64rem)");
  const [isUnfolded, setIsUnfolded] = useState(isExpected);
  const isOpen = isWide || isUnfolded;
  const FoldIcon = isUnfolded ? ChevronUpIcon : ChevronDownIcon;
  const heading = (
    <Text
      render={<span />}
      weight="semibold"
      iconLine="text"
      startEnhancer={<Icon aria-hidden="true" size={16} color="var(--primary)" />}
    >
      {title}
    </Text>
  );
  return (
    <div className="rounded-md border border-t-2 border-border border-t-primary bg-card" data-testid="RequestCard">
      {isWide ? (
        <div className="px-4 pt-3">{heading}</div>
      ) : (
        <button
          type="button"
          className="flex w-full items-start justify-between gap-3 px-4 py-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          aria-expanded={isUnfolded}
          aria-controls={bodyId}
          onClick={() => setIsUnfolded(!isUnfolded)}
        >
          {heading}
          <IconSlot text="base">
            <FoldIcon aria-hidden="true" size={16} />
          </IconSlot>
        </button>
      )}
      <div id={bodyId} hidden={!isOpen}>
        <div className="flex flex-col gap-3 px-4 pb-4 lg:pt-2">
          {children}
          <div className="flex flex-wrap gap-2 *:grow">{actions}</div>
          {error && (
            <Text size="sm" tone="destructive" role="alert">
              {error}
            </Text>
          )}
        </div>
      </div>
    </div>
  );
}
