import { useId, useState, type FormEvent, type ReactElement } from "react";
import {
  ChevronLeftIcon,
  CircleIcon,
  HandIcon,
  KeyboardIcon,
  PowerIcon,
  SendHorizontalIcon,
  SquareIcon,
} from "lucide-react";
import {
  Button,
  ButtonGroup,
  ConfirmationDialog,
  Field,
  FieldLabel,
  Input,
  Spinner,
  Stack,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@alexgorbatchev/shadcn";
import { PHONE_KEYS } from "../constants";
import { useFleetActions } from "../hooks/useFleetActions";
import { RequestError } from "../lib/RequestError";
import type { Act, IPhoneProps, Work } from "../types";

interface ILiveControlsProps extends IPhoneProps {
  act: Act;
  onFailure: (message: string | undefined) => void;
}

const BUTTONS = [
  { label: "Back", key: PHONE_KEYS.back, Icon: ChevronLeftIcon },
  { label: "Home", key: PHONE_KEYS.home, Icon: CircleIcon },
  { label: "Recent", key: PHONE_KEYS.recent, Icon: SquareIcon },
  { label: "Power", key: PHONE_KEYS.power, Icon: PowerIcon },
];

/** Takes a phone out of an agent's hands, and stands in for the buttons a picture does not have. */
export function LiveControls({ phone, loan, act, onFailure }: ILiveControlsProps): ReactElement {
  const { api, change } = useFleetActions();
  const id = useId();
  const formId = `${id}-typing`;
  const [isTyping, setIsTyping] = useState(false);
  const [text, setText] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const typeLabel = isTyping ? "Hide typing" : "Type";

  const takeOver = async (): Promise<void> => {
    await change((server) => server.takeOver(phone.serial));
    act({ kind: "key", key: PHONE_KEYS.wake });
  };
  const run = async (work: Work): Promise<void> => {
    setIsBusy(true);
    onFailure(undefined);
    try {
      await work();
    } catch (error) {
      onFailure(RequestError.messageOf(error));
    } finally {
      setIsBusy(false);
    }
  };
  const send = (event: FormEvent): void => {
    event.preventDefault();
    if (text) act({ kind: "text", text });
    setText("");
  };

  if (!loan?.taken) {
    return (
      <Stack align="start" data-testid="LiveControls">
        <Button loading={isBusy} onClick={() => (loan ? setIsAsking(true) : void run(takeOver))}>
          <HandIcon aria-hidden="true" data-icon="inline-start" />
          {loan ? "Take over" : "Use this phone"}
        </Button>
        <ConfirmationDialog
          open={isAsking}
          onOpenChange={setIsAsking}
          title={`Take over ${phone.name}?`}
          description={`This ends ${loan?.owner ?? "the borrower"}’s loan. You get the phone as it is now.`}
          confirmLabel="Take over"
          confirmIcon={<HandIcon aria-hidden="true" data-icon="inline-start" />}
          onConfirm={takeOver}
          renderError={RequestError.messageOf}
        />
      </Stack>
    );
  }
  if (loan.state !== "active") {
    return (
      <Stack direction="horizontal" gap="control" align="center" role="status" data-testid="LiveControls">
        <Spinner aria-hidden="true" />
        <Text size="sm">Getting the phone ready for you…</Text>
      </Stack>
    );
  }
  return (
    <Stack gap="control" data-testid="LiveControls">
      <Stack direction="horizontal" gap="control" role="group" aria-label="Phone controls">
        <div className="min-w-0 flex-1">
          <ButtonGroup aria-label="Navigation and typing" layout="equal" size="lg">
            {BUTTONS.map(({ label, key, Icon }) => (
              <Tooltip key={label}>
                <TooltipTrigger
                  render={<Button variant="outline" aria-label={label} onClick={() => act({ kind: "key", key })} />}
                >
                  <Icon aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            ))}
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant={isTyping ? "secondary" : "outline"}
                    aria-label={typeLabel}
                    aria-expanded={isTyping}
                    aria-controls={formId}
                    onClick={() => setIsTyping((previous) => !previous)}
                  />
                }
              >
                <KeyboardIcon aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>{typeLabel}</TooltipContent>
            </Tooltip>
          </ButtonGroup>
        </div>
        <Button size="lg" onClick={() => setIsFinishing(true)}>
          Finish
        </Button>
      </Stack>
      <ConfirmationDialog
        open={isFinishing}
        onOpenChange={setIsFinishing}
        title={`Finish using ${phone.name}?`}
        description="The phone will be available to borrow after cleanup removes apps and files added since it was last free. Cleanup also starts 10 minutes after you close the live view."
        confirmLabel="Finish"
        onConfirm={() => change(() => api.endLoan(loan.id))}
        renderError={RequestError.messageOf}
      />
      <form id={formId} hidden={!isTyping} onSubmit={send}>
        <Field>
          <FieldLabel htmlFor={id}>Type on the phone</FieldLabel>
          <Stack direction="horizontal" gap="control">
            <Input id={id} value={text} onChange={(event) => setText(event.target.value)} autoComplete="off" />
            <Button type="submit" variant="outline" disabled={!text}>
              <SendHorizontalIcon aria-hidden="true" data-icon="inline-start" />
              Send
            </Button>
          </Stack>
        </Field>
      </form>
    </Stack>
  );
}
