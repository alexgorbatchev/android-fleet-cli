import { useRef, useState, type ReactElement } from "react";
import { CircleAlertIcon, XIcon } from "lucide-react";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Text,
} from "@alexgorbatchev/shadcn";
import { useFleetActions } from "../hooks/useFleetActions";
import { createGestureQueue } from "../lib/createGestureQueue";
import { createLiveVideo } from "../lib/createLiveVideo";
import { createPlayer } from "../lib/createPlayer";
import { RequestError } from "../lib/RequestError";
import type { IPhoneProps } from "../types";
import { LiveControls } from "./LiveControls";
import { LiveHandover } from "./LiveHandover";
import { LiveScreen } from "./LiveScreen";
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
  return (
    // The picture reaches the edges of the window, so the dialog's own padding goes.
    <div className="-m-panel flex min-h-0 flex-1 flex-col" data-testid="LiveView">
      <header className="flex min-h-[max(var(--ag-target-min),calc(var(--ag-control-h)+6px))] shrink-0 items-center gap-2 border-b border-border ps-3 pe-1">
        <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-baseline sm:gap-3">
          <DialogTitle render={<h2 className="truncate" title={name} />}>{name}</DialogTitle>
          <DialogDescription render={<div className="flex min-w-0 leading-tight sm:shrink-0" title={phone.status} />}>
            <ToneLabel tone={phone.tone} size="xs" truncate>
              {phone.status}
            </ToneLabel>
          </DialogDescription>
        </div>
        <LiveHandover phone={phone} loan={loan} act={act} onFailure={setFailure} />
        <DialogClose render={<Button variant="ghost" size="icon-sm" aria-label="Close" />}>
          <XIcon aria-hidden="true" />
        </DialogClose>
      </header>
      {failure && (
        <div
          className="flex shrink-0 items-center gap-2 border-b border-border bg-destructive/10 py-1 ps-3 pe-1"
          role="alert"
        >
          <div className="min-w-0 flex-1">
            <Text size="sm" tone="destructive" startEnhancer={<CircleAlertIcon aria-hidden="true" size="1em" />}>
              {failure}
            </Text>
          </div>
          <Button variant="ghost" size="icon-sm" aria-label="Dismiss" onClick={() => setFailure(undefined)}>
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
