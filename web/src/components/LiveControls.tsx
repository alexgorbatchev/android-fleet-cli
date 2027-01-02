import { useId, useRef, useState, type FormEvent, type ReactElement, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ChevronLeftIcon, CircleIcon, KeyboardIcon, PowerIcon, SquareIcon, type LucideIcon } from "lucide-react";
import {
  Button,
  Input,
  RelativeTime,
  Spinner,
  Stack,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@alexgorbatchev/shadcn";
import { PHONE_KEYS } from "../constants";
import { holderOf } from "../lib/holderOf";
import type { Act, ILoan, ILoanProps } from "../types";
import { Reference } from "./Reference";

interface ILiveControlsProps {
  loan?: ILoan;
  act: Act;
  /** The phone's picture, which the controls sit next to. */
  children: ReactNode;
}

interface IControlProps {
  label: string;
  Icon: LucideIcon;
  onClick: () => void;
  /** The part of the page that the button shows and hides. */
  reveals?: { id: string; isShown: boolean };
}

const BUTTONS = [
  { label: "Back", key: PHONE_KEYS.back, Icon: ChevronLeftIcon },
  { label: "Home", key: PHONE_KEYS.home, Icon: CircleIcon },
  { label: "Recent", key: PHONE_KEYS.recent, Icon: SquareIcon },
  { label: "Power", key: PHONE_KEYS.power, Icon: PowerIcon },
];

/**
 * Stands in for the buttons that a picture of a phone does not have. The controls sit under the picture.
 */
export function LiveControls({ loan, act, children }: ILiveControlsProps): ReactElement {
  const formId = useId();
  const field = useRef<HTMLInputElement>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [text, setText] = useState("");
  const isInHand = loan?.taken === true && loan.state === "active";
  const isGettingReady = loan?.taken === true && loan.state !== "active";

  const toggleTyping = (): void => {
    // A phone's browser opens its keyboard only for a field that gets the focus within the tap itself.
    flushSync(() => setIsTyping(!isTyping));
    if (!isTyping) field.current?.focus();
  };
  const send = (event: FormEvent): void => {
    event.preventDefault();
    if (text) act({ kind: "text", text });
    setText("");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col" data-testid="LiveControls">
      <div className="relative isolate min-h-0 flex-1 [container-type:size]">
        <div className="grid size-full grid-rows-[minmax(0,1fr)] bg-bench @xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          {loan && <LiveLoan loan={loan} />}
          <div className="min-h-0 min-w-0 @xl:col-start-2 @xl:row-start-1">{children}</div>
        </div>
        {isGettingReady && (
          <div
            className="absolute inset-x-0 bottom-0 flex justify-center border-t border-border bg-card p-2"
            role="status"
          >
            <Stack direction="horizontal" gap="control" align="center">
              <Spinner aria-hidden="true" />
              <Text size="sm">Getting the phone ready for you…</Text>
            </Stack>
          </div>
        )}
      </div>
      {isInHand && (
        <div className="shrink-0 border-t border-border bg-card">
          <div className="live-bar justify-items-center" role="group" aria-label="Phone controls">
            {BUTTONS.map(({ label, key, Icon }) => (
              <Control key={label} label={label} Icon={Icon} onClick={() => act({ kind: "key", key })} />
            ))}
            <Control
              label={isTyping ? "Hide typing" : "Type"}
              Icon={KeyboardIcon}
              onClick={toggleTyping}
              reveals={{ id: formId, isShown: isTyping }}
            />
          </div>
          <form id={formId} className="border-t border-border" hidden={!isTyping} onSubmit={send}>
            <div className="live-bar">
              <div className="col-span-4">
                <Input
                  ref={field}
                  aria-label="Type on the phone"
                  placeholder="Type on the phone"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  autoComplete="off"
                />
              </div>
              <div className="justify-self-center">
                <Button type="submit" variant="outline" size="xs" data-live-button="" disabled={!text}>
                  Send
                </Button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/** Who has the phone and why, in the room a wide view leaves beside the picture. */
function LiveLoan({ loan }: ILoanProps): ReactElement {
  const { name, task, reference } = holderOf(loan);
  return (
    <div
      className="hidden w-64 max-w-[calc(100%-1.5rem)] self-start rounded-md border border-border bg-card p-3 wrap-anywhere @5xl:col-start-1 @5xl:row-start-1 @5xl:m-3 @5xl:block"
      data-testid="LiveLoan"
    >
      <Text size="sm" weight="medium">
        {name}
      </Text>
      {task && <Text size="sm">{task}</Text>}
      {reference && (
        <Text size="sm">
          <Reference text={reference} />
        </Text>
      )}
      {loan.state === "active" && loan.due_at > 0 && (
        <Text size="sm" tone="muted">
          due back <RelativeTime value={loan.due_at} />
        </Text>
      )}
      {loan.doing && !loan.taken && (
        <Text size="sm" tone="muted">
          Running: {loan.doing}
        </Text>
      )}
    </div>
  );
}

function Control({ label, Icon, onClick, reveals }: IControlProps): ReactElement {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            data-live-button="icon"
            aria-label={label}
            aria-expanded={reveals?.isShown}
            aria-controls={reveals?.id}
            onClick={onClick}
          />
        }
      >
        <Icon aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}
