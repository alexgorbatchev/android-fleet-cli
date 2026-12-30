import type { ReactElement } from "react";
import { CodeBlock, LoadState, Stack, Text } from "@alexgorbatchev/shadcn";
import { RequestError } from "../lib/RequestError";
import { useFleetActions } from "../hooks/useFleetActions";
import { useLive } from "../hooks/useLive";

interface IStepOutputProps {
  loan: string;
  step: number;
}

/** What a step printed, growing while it runs. */
export function StepOutput({ loan, step }: IStepOutputProps): ReactElement {
  const { api } = useFleetActions();
  const live = useLive(() => api.loadOutput(loan, step));
  return (
    <LoadState state={live} label="output" describeError={RequestError.messageOf}>
      {({ text, isCut }) =>
        text ? (
          <Stack gap="control" data-testid="StepOutput">
            {isCut && (
              <Text size="sm" tone="muted">
                Only the end is shown.
              </Text>
            )}
            <CodeBlock aria-label="Output" maxHeight="md">
              {text}
            </CodeBlock>
          </Stack>
        ) : (
          <Text size="sm" tone="muted" data-testid="StepOutput">
            It printed nothing.
          </Text>
        )
      }
    </LoadState>
  );
}
