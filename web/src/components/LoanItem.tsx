import { useState, type ReactElement } from "react";
import { ChevronRightIcon, HourglassIcon } from "lucide-react";
import { IconSlot, RelativeTime, Text } from "@alexgorbatchev/shadcn";
import type { ILoanProps, IPhone } from "../types";
import { LoanSheet } from "./LoanSheet";
import { PhonePicture } from "./PhonePicture";
import { ToneLabel } from "./ToneLabel";

interface ILoanItemProps extends ILoanProps {
  /** The phone it has now. */
  phone?: IPhone;
}

/** One loan in a list. A current one shows its phone; an earlier one takes less room. */
export function LoanItem({ loan, phone }: ILoanItemProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const status = loan.place > 0 ? `${loan.status}, number ${loan.place} in line` : loan.status;
  return (
    <div data-testid="LoanItem">
      <button
        type="button"
        className="flex w-full items-start gap-4 px-3 py-3 text-start outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-4"
        onClick={() => setIsOpen(true)}
      >
        {loan.state !== "ended" && (
          // The row's text names the phone already.
          <span aria-hidden="true" className="flex w-10 shrink-0 justify-center text-muted-foreground">
            {phone ? <PhonePicture phone={phone} size="thumb" /> : <HourglassIcon size={20} />}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <Text render={<span />} weight="medium">
            {loan.task || loan.owner}
          </Text>
          <Text render={<span />} size="sm" tone="muted">
            {loan.owner} · {loan.phone || `wants ${loan.wants}`} · {loan.ended_at > 0 ? "ended " : "asked "}
            <RelativeTime value={loan.ended_at || loan.created_at} />
          </Text>
          {loan.taken_by && (
            <Text render={<span />} size="sm">
              Taken over by {loan.taken_by}
              {loan.taken_task && `: ${loan.taken_task}`}
            </Text>
          )}
          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <ToneLabel tone={loan.tone}>{status}</ToneLabel>
            {loan.state === "active" && loan.due_at > 0 && (
              <span className="text-sm text-muted-foreground sm:hidden">
                due back <RelativeTime value={loan.due_at} />
              </span>
            )}
          </span>
          {loan.doing && !loan.taken && (
            <Text render={<span />} size="sm" tone="muted">
              Running: {loan.doing}
            </Text>
          )}
        </span>
        {loan.state === "active" && loan.due_at > 0 && (
          <span className="hidden shrink-0 sm:block">
            <Text render={<span />} tone="muted" tabular>
              due back <RelativeTime value={loan.due_at} />
            </Text>
          </span>
        )}
        <IconSlot text="base">
          <ChevronRightIcon aria-hidden="true" size={16} />
        </IconSlot>
      </button>
      <LoanSheet loan={loan} isOpen={isOpen} onOpenChange={setIsOpen} />
    </div>
  );
}
