import { useState, type ReactElement } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  RelativeTime,
  Stack,
  Text,
} from "@alexgorbatchev/shadcn";
import { FramedImage } from "@alexgorbatchev/shadcn/image-viewer";
import { formatSpan } from "../lib/formatUtils";
import type { IStep } from "../types";
import { StepOutput } from "./StepOutput";
import { ToneLabel } from "./ToneLabel";
import { useFleetActions } from "../hooks/useFleetActions";

interface IStepItemProps {
  loan: string;
  step: IStep;
}

/** One thing that was done on the phone, with what it printed or showed. */
export function StepItem({ loan, step }: IStepItemProps): ReactElement {
  const { api } = useFleetActions();
  const [isOpen, setIsOpen] = useState(false);
  const toggle = isOpen ? "Hide output" : "Show output";
  const ToggleIcon = isOpen ? ChevronUpIcon : ChevronDownIcon;
  const hasDetails = step.failures.length > 0 || step.has_picture;
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} data-testid="StepItem">
      <div className="rounded-md border border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex min-w-[10rem] flex-1 flex-col items-start gap-1">
            <Text weight="medium">{step.title}</Text>
            <ToneLabel tone={step.tone}>{step.status}</ToneLabel>
            {step.error && (
              <Text size="sm" tone="muted">
                {step.error}
              </Text>
            )}
          </div>
          <div className="flex items-center gap-2">
            {step.ended_at > 0 && step.started_at > 0 && (
              <Text size="sm" tone="muted">
                {formatSpan(step.ended_at - step.started_at)}
              </Text>
            )}
            {step.ended_at === 0 && step.started_at > 0 && (
              <Text size="sm" tone="muted">
                started <RelativeTime value={step.started_at} />
              </Text>
            )}
            {step.has_output && (
              <CollapsibleTrigger
                render={<Button variant="ghost" size="sm" aria-label={`${toggle} of step ${step.n}: ${step.title}`} />}
              >
                {toggle}
                <ToggleIcon aria-hidden="true" data-icon="inline-end" />
              </CollapsibleTrigger>
            )}
          </div>
        </div>
        {(hasDetails || isOpen) && (
          <div className="mt-3 wrap-anywhere">
            <Stack gap="control" align="stretch">
              {step.failures.map((failure) => (
                <Text key={failure} size="sm">
                  {failure}
                </Text>
              ))}
              {step.has_picture && (
                <FramedImage
                  src={api.stepPictureUrl(loan, step.n)}
                  alt={`Screenshot from step ${step.n}`}
                  size="contain"
                />
              )}
              <CollapsibleContent>
                <StepOutput loan={loan} step={step.n} />
              </CollapsibleContent>
            </Stack>
          </div>
        )}
      </div>
    </Collapsible>
  );
}
