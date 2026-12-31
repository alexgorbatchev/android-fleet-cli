import { useId, useState, type FormEvent, type ReactElement } from "react";
import {
  CheckIcon,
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
      <Stack gap="control" align="start" data-testid="LiveControls">
        {loan?.task && <Text>{loan.task}</Text>}
        <Text size="sm" tone="muted">
          {loan
            ? `${loan.owner} has this phone, and you are only watching. Taking over ends its loan and tells it that you have the phone. You get the phone as it is now.`
            : "While you use this phone, nobody can borrow it."}
        </Text>
        <Button loading={isBusy} onClick={() => (loan ? setIsAsking(true) : void run(takeOver))}>
          <HandIcon aria-hidden="true" data-icon="inline-start" />
          {loan ? "Take over" : "Use this phone"}
        </Button>
        <ConfirmationDialog
          open={isAsking}
          onOpenChange={setIsAsking}
          title={`Take over ${phone.name}?`}
          description={`Whatever ${loan?.owner ?? "the borrower"} is running stops, and its loan ends.`}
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
    <Stack gap="panel" data-testid="LiveControls">
      <ButtonGroup aria-label="Phone buttons" layout="equal">
        {BUTTONS.map(({ label, key, Icon }) => (
          <Button key={label} variant="outline" onClick={() => act({ kind: "key", key })}>
            <span className="contents max-[359px]:hidden">
              <Icon aria-hidden="true" data-icon="inline-start" />
            </span>
            {label}
          </Button>
        ))}
      </ButtonGroup>
      <Stack gap="control" align="start">
        <Text size="sm" tone="muted">
          When you finish, the apps and files added since the phone was last free are removed, and it can be borrowed
          again. That also happens 10 minutes after you close this view.
        </Text>
        <Stack direction="horizontal" gap="control" wrap>
          <Button loading={isBusy} onClick={() => void run(() => change(() => api.endLoan(loan.id)))}>
            <CheckIcon aria-hidden="true" data-icon="inline-start" />
            Finish
          </Button>
          <Button
            variant="outline"
            aria-expanded={isTyping}
            aria-controls={formId}
            onClick={() => setIsTyping((previous) => !previous)}
          >
            <KeyboardIcon aria-hidden="true" data-icon="inline-start" />
            {isTyping ? "Hide typing" : "Type"}
          </Button>
        </Stack>
      </Stack>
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
