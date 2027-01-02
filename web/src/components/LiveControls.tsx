import { useId, useRef, useState, type FormEvent, type ReactElement, type ReactNode } from "react";
import { flushSync } from "react-dom";
import {
  ChevronLeftIcon,
  CircleIcon,
  KeyboardIcon,
  PowerIcon,
  SendHorizontalIcon,
  SquareIcon,
  type LucideIcon,
} from "lucide-react";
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
  useMediaQuery,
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
 * Stands in for the buttons that a picture of a phone does not have. They take a bar under the picture in a narrow
 * view, and room that is free anyway, right beside it, in a wide one.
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
        <div className="grid size-full grid-rows-[minmax(0,1fr)_auto] bg-bench @xl:grid-cols-[1fr_auto_1fr] @xl:grid-rows-1">
          {loan && <LiveLoan loan={loan} />}
          <div className="min-h-0 min-w-0 @xl:col-start-2 @xl:row-start-1">{children}</div>
          {isInHand && (
            <div
              className="z-10 grid auto-cols-fr grid-flow-col place-items-center border-t border-border bg-card @max-xl:live-bar @xl:p-1 @xl:col-start-3 @xl:auto-cols-auto @xl:grid-flow-row @xl:self-center-safe @xl:ms-3 @xl:justify-self-start @xl:rounded-md @xl:border"
              role="group"
              aria-label="Phone controls"
            >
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
          )}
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
        <form id={formId} className="shrink-0 border-t border-border bg-card p-2" hidden={!isTyping} onSubmit={send}>
          <div className="mx-auto flex max-w-xl items-center gap-2">
            <Input
              ref={field}
              aria-label="Type on the phone"
              placeholder="Type on the phone"
              value={text}
              onChange={(event) => setText(event.target.value)}
              autoComplete="off"
            />
            <Button type="submit" variant="outline" disabled={!text}>
              <SendHorizontalIcon aria-hidden="true" data-icon="inline-start" />
              Send
            </Button>
          </div>
        </form>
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
  const isWide = useMediaQuery("(min-width: 36rem)");
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={label}
            aria-expanded={reveals?.isShown}
            aria-controls={reveals?.id}
            onClick={onClick}
          />
        }
      >
        <Icon aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent side={isWide ? "right" : "top"}>{label}</TooltipContent>
    </Tooltip>
  );
}
