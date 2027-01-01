import type { ReactElement } from "react";
import { Heading, LoadState, Stack, Text } from "@alexgorbatchev/shadcn";
import { RequestError } from "../lib/RequestError";
import type { Tone } from "../types";
import { StepItem } from "./StepItem";
import { useFleetActions } from "../hooks/useFleetActions";
import { useLive } from "../hooks/useLive";

interface ILoanStepsProps {
  loan: string;
}

const DOTS: Record<Tone, string> = { good: "bg-success", busy: "bg-primary", warn: "bg-warning", off: "bg-input" };

/** What was done on the phone, kept current while it shows. */
export function LoanSteps({ loan }: ILoanStepsProps): ReactElement {
  const { api } = useFleetActions();
  const live = useLive(() => api.loadSteps(loan));
  return (
    <Stack gap="control" render={<section aria-label="Steps" />} data-testid="LoanSteps">
      <Heading level={3} size="base">
        Steps, latest first
      </Heading>
      <LoadState state={live} label="steps" describeError={RequestError.messageOf}>
        {({ steps }) =>
          steps.length > 0 ? (
            <ol className="ms-1.5">
              {steps.toReversed().map((step) => (
                <li key={step.n} className="relative border-s border-border ps-5 pb-3 last:pb-0">
                  <span
                    aria-hidden="true"
                    className={`absolute -start-[5.5px] top-4 size-2.5 rounded-full ring-4 ring-popover ${DOTS[step.tone]}`}
                  />
                  <StepItem loan={loan} step={step} />
                </li>
              ))}
            </ol>
          ) : (
            <Text tone="muted">Nothing yet.</Text>
          )
        }
      </LoadState>
    </Stack>
  );
}
