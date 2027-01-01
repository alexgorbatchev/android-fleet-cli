import { useState, type ReactElement } from "react";
import { CircleStopIcon } from "lucide-react";
import {
  Button,
  ConfirmationDialog,
  RelativeTime,
  Separator,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@alexgorbatchev/shadcn";
import { formatSpan } from "../lib/formatUtils";
import { RequestError } from "../lib/RequestError";
import type { ILoan } from "../types";
import { LoanSteps } from "./LoanSteps";
import { Reference } from "./Reference";
import { ScrollBody } from "./ScrollBody";
import { ToneLabel } from "./ToneLabel";
import { useFleetActions } from "../hooks/useFleetActions";

interface ILoanSheetProps {
  loan: ILoan;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/** One loan: who, which phone, and what was done on it. */
export function LoanSheet({ loan, isOpen, onOpenChange }: ILoanSheetProps): ReactElement {
  const { change } = useFleetActions();
  const [isEnding, setIsEnding] = useState(false);
  const canEnd = loan.state !== "ended" && loan.state !== "cleaning";
  const isWaiting = loan.state === "waiting";
  const texts = textsOf(loan);
  const facts = [
    { term: "Borrower", details: loan.owner },
    loan.task !== "" && { term: "Reason", details: loan.task },
    Boolean(loan.reference) && { term: "Reference", details: <Reference text={loan.reference ?? ""} /> },
    Boolean(loan.taken_by) && { term: "Taken over by", details: loan.taken_by },
    Boolean(loan.taken_task) && { term: "Takeover reason", details: loan.taken_task },
    Boolean(loan.taken_reference) && {
      term: "Takeover reference",
      details: <Reference text={loan.taken_reference ?? ""} />,
    },
    { term: "Phone", details: loan.phone || "None yet" },
    { term: "Needs", details: loan.wants },
    { term: "Requested", details: <RelativeTime value={loan.created_at} /> },
    loan.granted_at > 0 &&
      loan.ended_at > 0 && { term: "Had it for", details: formatSpan(loan.ended_at - loan.granted_at) },
    loan.state === "active" && loan.due_at > 0 && { term: "Due back", details: <RelativeTime value={loan.due_at} /> },
  ].filter((fact) => fact !== false);
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="right" width="40rem">
        <SheetHeader>
          <SheetTitle>{loan.task || loan.owner}</SheetTitle>
          <SheetDescription render={<div />}>
            <ToneLabel tone={loan.tone} variant="chip">
              {loan.status}
            </ToneLabel>
          </SheetDescription>
        </SheetHeader>
        <ScrollBody isPadded>
          <div className="flex flex-col gap-6" data-testid="LoanSheet--body">
            <dl
              aria-label="About this loan"
              className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-sm bg-secondary p-4 text-sm sm:grid-cols-3"
            >
              {facts.map(({ term, details }) => (
                <div key={term} className="min-w-0">
                  <dt className="text-muted-foreground">{term}</dt>
                  <dd className="font-medium wrap-anywhere">{details}</dd>
                </div>
              ))}
            </dl>
            {!isWaiting && <LoanSteps loan={loan.id} />}
          </div>
        </ScrollBody>
        {canEnd && (
          <div>
            <Separator />
            <SheetFooter>
              <Button variant="destructive" onClick={() => setIsEnding(true)}>
                <CircleStopIcon aria-hidden="true" data-icon="inline-start" />
                {texts.end}
              </Button>
            </SheetFooter>
          </div>
        )}
        <ConfirmationDialog
          open={isEnding}
          onOpenChange={setIsEnding}
          title={texts.title}
          description={texts.description}
          confirmLabel={texts.end}
          confirmIcon={<CircleStopIcon aria-hidden="true" data-icon="inline-start" />}
          onConfirm={() => change((api) => api.endLoan(loan.id))}
          renderError={RequestError.messageOf}
        />
      </SheetContent>
    </Sheet>
  );
}

interface IEndTexts {
  end: string;
  title: string;
  description: string;
}

/** What ending means at this point. */
function textsOf({ state, taken: isTaken }: ILoan): IEndTexts {
  if (state === "waiting") {
    return {
      end: "Take out of line",
      title: "Take it out of line?",
      description: "The borrower is told that you ended its request.",
    };
  }
  if (isTaken) {
    return { end: "Finish", title: "Finish using the phone?", description: "It is cleaned and can be borrowed again." };
  }
  return {
    end: "End loan",
    title: "End this loan?",
    description: "Whatever is running stops, the borrower is told that you ended it, and the phone is cleaned.",
  };
}
