import { useRef, useState, type ReactElement } from "react";
import { ChevronDownIcon, CircleAlertIcon, XIcon } from "lucide-react";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  RelativeTime,
  Text,
} from "@alexgorbatchev/shadcn";
import { useFleetActions } from "../hooks/useFleetActions";
import { createGestureQueue } from "../lib/createGestureQueue";
import { createLiveVideo } from "../lib/createLiveVideo";
import { createPlayer } from "../lib/createPlayer";
import { holderOf } from "../lib/holderOf";
import { RequestError } from "../lib/RequestError";
import type { IPhoneProps } from "../types";
import { LiveControls } from "./LiveControls";
import { LiveHandover } from "./LiveHandover";
import { LiveScreen } from "./LiveScreen";
import { Reference } from "./Reference";
import { ToneLabel } from "./ToneLabel";

interface ILivePhoneProps extends IPhoneProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/** A phone's screen as it is now, to watch and to take over. The phone sends video only while this is open. */
export function LivePhone({ phone, loan, isOpen, onOpenChange }: ILivePhoneProps): ReactElement {
  const popup = useRef<HTMLDivElement>(null);
  // Typing reaches a phone in the owner's hands at once, and the focus does not start on Finish.
  const findScreen = () => popup.current?.querySelector<HTMLElement>("[role=application]") ?? true;
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent ref={popup} size="fullscreen" showCloseButton={false} initialFocus={findScreen}>
        <LiveView phone={phone} loan={loan} />
      </DialogContent>
    </Dialog>
  );
}

function LiveView({ phone, loan }: IPhoneProps): ReactElement {
  const { api } = useFleetActions();
  const { serial, name } = phone;
  const [failure, setFailure] = useState<string>();
  const [video] = useState(() =>
    createLiveVideo({ watch: (signal) => api.watchPhone(serial, signal), page: document, createPlayer }),
  );
  const [act] = useState(() =>
    createGestureQueue(
      (gestures) => api.sendGestures(serial, gestures),
      (error) => setFailure(RequestError.messageOf(error)),
    ),
  );
  const isInHand = loan?.taken === true && loan.state === "active";
  const holder = loan && holderOf(loan);
  return (
    // The picture reaches the edges of the window, so the dialog's own padding goes.
    <div className="-m-panel flex min-h-0 flex-1 flex-col" data-testid="LiveView">
      <header className="shrink-0 border-b border-border bg-card">
        <div className="live-bar">
          <div
            className={`relative flex min-w-0 flex-col justify-center self-stretch pe-2 lg:flex-row lg:items-center lg:justify-start lg:gap-2 ${isInHand ? "col-span-3" : "col-span-2"}`}
          >
            <DialogTitle render={<h2 className="truncate" title={name} />}>{name}</DialogTitle>
            <DialogDescription render={<div className={holder ? "sr-only lg:flex lg:not-sr-only" : "flex min-w-0"} />}>
              <ToneLabel tone={phone.tone} size="xs" truncate>
                {phone.status}
              </ToneLabel>
            </DialogDescription>
            {loan && holder && (
              <Popover>
                <PopoverTrigger
                  aria-label={`Loan details for ${name}`}
                  render={
                    <button
                      type="button"
                      className="flex min-w-0 items-center gap-1 self-start text-primary outline-none before:absolute before:inset-0 focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
                    />
                  }
                >
                  <ToneLabel tone={phone.tone} size="xs" truncate>
                    {holder.name}
                  </ToneLabel>
                  <span className="shrink-0">
                    <ChevronDownIcon aria-hidden="true" size={12} />
                  </span>
                </PopoverTrigger>
                <PopoverContent align="start">
                  <div className="space-y-1 wrap-anywhere">
                    <PopoverTitle>{holder.name}</PopoverTitle>
                    {holder.task && <Text size="sm">{holder.task}</Text>}
                    {holder.reference && (
                      <Text size="sm">
                        <Reference text={holder.reference} />
                      </Text>
                    )}
                    {loan.state === "active" && loan.due_at > 0 && (
                      <Text size="sm" tone="muted">
                        due back <RelativeTime value={loan.due_at} />
                      </Text>
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>
          <div className={isInHand ? "col-start-4 justify-self-center" : "col-span-2 col-start-3 justify-self-end"}>
            <LiveHandover phone={phone} loan={loan} act={act} />
          </div>
          <div className="col-start-5 justify-self-center">
            <DialogClose render={<Button variant="ghost" size="xs" data-live-button="" />}>Close</DialogClose>
          </div>
        </div>
      </header>
      {failure && (
        <div
          className="flex shrink-0 items-center gap-2 border-b border-border bg-destructive/10 px-2 py-1"
          role="alert"
        >
          <div className="min-w-0 flex-1">
            <Text size="sm" tone="destructive" startEnhancer={<CircleAlertIcon aria-hidden="true" size="1em" />}>
              {failure}
            </Text>
          </div>
          <Button
            variant="ghost"
            size="icon-xs"
            data-live-button="icon"
            aria-label="Dismiss"
            onClick={() => setFailure(undefined)}
          >
            <XIcon aria-hidden="true" />
          </Button>
        </div>
      )}
      <LiveControls loan={loan} act={act}>
        <LiveScreen
          name={name}
          video={video}
          shape={phone.facts}
          act={isInHand ? act : undefined}
          canUsePhone={!loan}
        />
      </LiveControls>
    </div>
  );
}
