import type { ReactElement } from "react";
import { CheckIcon, ClockIcon, XIcon } from "lucide-react";
import { Button, RelativeTime, Text } from "@alexgorbatchev/shadcn";
import { formatSpan } from "../lib/formatUtils";
import type { ILoan } from "../types";
import { useFleetActions } from "../hooks/useFleetActions";
import { RequestCard } from "./RequestCard";

/** How long a loan lasts when the owner has not allowed more. */
const USUAL_LIMIT = "30m";

interface ITimeRequestProps {
  loan: ILoan;
  ask: NonNullable<ILoan["ask"]>;
}

/** A borrower that wants a phone for longer than usual. */
export function TimeRequest({ loan, ask }: ITimeRequestProps): ReactElement {
  const { attempt } = useFleetActions();
  const span = formatSpan(ask.ms);
  return (
    <div role="group" aria-label={`Time for ${loan.owner}`} data-testid="TimeRequest">
      <RequestCard
        title={
          loan.phone
            ? `${loan.owner} wants to keep ${loan.phone} for ${span}`
            : `${loan.owner} wants a phone for ${span}`
        }
        icon={ClockIcon}
        actions={
          <>
            <Button onClick={() => attempt((api) => api.answerLoan(loan.id, true))}>
              <CheckIcon aria-hidden="true" data-icon="inline-start" />
              Allow {span}
            </Button>
            <Button variant="outline" onClick={() => attempt((api) => api.answerLoan(loan.id, false))}>
              <XIcon aria-hidden="true" data-icon="inline-start" />
              Keep the {USUAL_LIMIT} limit
            </Button>
          </>
        }
      >
        <Text size="sm">{ask.why || "It gave no reason."}</Text>
        {loan.state === "active" && (
          <Text size="sm" tone="muted">
            The {span} count from the start of the loan. If you refuse, the phone is due back{" "}
            <RelativeTime value={loan.due_at} />.
          </Text>
        )}
      </RequestCard>
    </div>
  );
}
