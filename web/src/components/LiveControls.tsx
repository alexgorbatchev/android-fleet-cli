import { useId, useRef, useState, type CSSProperties, type FormEvent, type ReactElement, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ChevronLeftIcon, CircleIcon, KeyboardIcon, PowerIcon, SquareIcon, type LucideIcon } from "lucide-react";
import { Button, Input, Spinner, Stack, Text, Tooltip, TooltipContent, TooltipTrigger } from "@alexgorbatchev/shadcn";
import { PHONE_KEYS } from "../constants";
import type { Act, ILoan } from "../types";

interface ILiveControlsProps {
  loan?: ILoan;
  act: Act;
  header?: ReactNode;
  aspectRatio?: number;
  /** The picture and any feedback over it. */
  children: ReactNode;
}

interface ILiveFrameStyle extends CSSProperties {
  "--live-aspect": number;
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
export function LiveControls({ loan, act, header, aspectRatio = 9 / 20, children }: ILiveControlsProps): ReactElement {
  const formId = useId();
  const field = useRef<HTMLInputElement>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [text, setText] = useState("");
  const isInHand = loan?.taken === true && loan.state === "active";
  const isGettingReady = loan?.taken === true && loan.state !== "active";
  const frameStyle: ILiveFrameStyle = { "--live-aspect": aspectRatio };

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
    <div
      className="live-frame flex flex-col bg-card outline outline-border"
      style={frameStyle}
      data-testid="LiveControls"
    >
      {header}
      <div className="relative isolate min-h-0 flex-1 bg-device">
        {children}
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
        <footer className="shrink-0">
          <div
            className="live-bar justify-items-center border-t border-border"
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
          <form id={formId} hidden={!isTyping} onSubmit={send}>
            <div className="live-bar border-t border-border">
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
        </footer>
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
