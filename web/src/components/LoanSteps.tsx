import type { ReactElement } from "react";
import { Heading, LoadState, Stack, Text } from "@alexgorbatchev/shadcn";
import { RequestError } from "../lib/RequestError";
import { StepItem } from "./StepItem";
import { useFleetActions } from "../hooks/useFleetActions";
import { useLive } from "../hooks/useLive";

interface ILoanStepsProps {
  loan: string;
}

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
            <Stack gap="control">
              {steps.toReversed().map((step) => (
                <StepItem key={step.n} loan={loan} step={step} />
              ))}
            </Stack>
          ) : (
            <Text tone="muted">Nothing yet.</Text>
          )
        }
      </LoadState>
    </Stack>
  );
}
