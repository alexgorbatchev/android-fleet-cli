import { useState, type ReactElement } from "react";
import { ChevronRightIcon } from "lucide-react";
import { IconSlot, RelativeTime, Text } from "@alexgorbatchev/shadcn";
import { holderOf } from "../lib/holderOf";
import type { ILoanProps } from "../types";
import { LoanSheet } from "./LoanSheet";

/** Who has a phone and what for, across the foot of the phone's card. Opens the loan. */
export function LoanLink({ loan }: ILoanProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const { name, task, reference } = holderOf(loan);
  return (
    <div data-testid="LoanLink">
      <button
        type="button"
        className="flex w-full items-start gap-3 border-t border-border px-3 py-2.5 text-start outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-4"
        aria-label={`Show loan: ${task || name}`}
        onClick={() => setIsOpen(true)}
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <Text render={<span />} size="sm" weight="semibold">
            {name}
          </Text>
          {task && (
            <Text render={<span />} size="sm" lines={2}>
              {task}
            </Text>
          )}
          <span className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span>
              {loan.state === "active" && loan.due_at > 0 ? (
                <>
                  due back <RelativeTime value={loan.due_at} />
                </>
              ) : (
                loan.status.toLowerCase()
              )}
            </span>
            {reference && <span className="min-w-0 truncate">{reference}</span>}
          </span>
        </span>
        <IconSlot text="sm">
          <ChevronRightIcon aria-hidden="true" size={16} />
        </IconSlot>
      </button>
      <LoanSheet loan={loan} isOpen={isOpen} onOpenChange={setIsOpen} />
    </div>
  );
}
