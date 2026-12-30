import { useState, type ReactElement } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemTitle,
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
      <Item variant="outline" size="sm">
        <ItemContent>
          <ItemTitle wrap>{step.title}</ItemTitle>
          <ToneLabel tone={step.tone}>{step.status}</ToneLabel>
          {step.error && <ItemDescription wrap>{step.error}</ItemDescription>}
        </ItemContent>
        <ItemActions>
          {step.ended_at > 0 && step.started_at > 0 && (
            <ItemDescription>{formatSpan(step.ended_at - step.started_at)}</ItemDescription>
          )}
          {step.ended_at === 0 && step.started_at > 0 && (
            <ItemDescription>
              started <RelativeTime value={step.started_at} />
            </ItemDescription>
          )}
          {step.has_output && (
            <CollapsibleTrigger
              render={<Button variant="ghost" size="sm" aria-label={`${toggle} of step ${step.n}: ${step.title}`} />}
            >
              {toggle}
              <ToggleIcon aria-hidden="true" data-icon="inline-end" />
            </CollapsibleTrigger>
          )}
        </ItemActions>
        {(hasDetails || isOpen) && (
          <ItemFooter>
            <Stack gap="control" align="stretch" grow>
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
          </ItemFooter>
        )}
      </Item>
    </Collapsible>
  );
}
