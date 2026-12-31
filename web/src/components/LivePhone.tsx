import { useState, type ReactElement } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  ErrorAlert,
  Stack,
} from "@alexgorbatchev/shadcn";
import { useFleetActions } from "../hooks/useFleetActions";
import { createGestureQueue } from "../lib/createGestureQueue";
import { createLiveVideo } from "../lib/createLiveVideo";
import { createPlayer } from "../lib/createPlayer";
import { RequestError } from "../lib/RequestError";
import type { IPhoneProps } from "../types";
import { LiveControls } from "./LiveControls";
import { LiveScreen } from "./LiveScreen";
import { ToneLabel } from "./ToneLabel";

interface ILivePhoneProps extends IPhoneProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/** A phone's screen as it is now, to watch and to take over. The phone sends video only while this is open. */
export function LivePhone({ phone, loan, isOpen, onOpenChange }: ILivePhoneProps): ReactElement {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent size="fullscreen">
        <DialogHeader>
          <Stack direction="horizontal" gap="control" align="center" wrap>
            <DialogTitle render={<h2 className="wrap-anywhere" />}>{phone.name}</DialogTitle>
            <DialogDescription render={<div />}>
              <ToneLabel tone={phone.tone}>{phone.status}</ToneLabel>
            </DialogDescription>
          </Stack>
        </DialogHeader>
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
    <div className="flex min-h-0 flex-1 flex-col gap-panel md:flex-row" data-testid="LiveView">
      <div className="min-h-0 min-w-0 flex-1">
        <LiveScreen name={name} video={video} act={isInHand ? act : undefined} canUsePhone={!loan} />
      </div>
      <div className="shrink-0 md:w-80">
        <Stack gap="panel">
          {failure && <ErrorAlert title="That did not work">{failure}</ErrorAlert>}
          <LiveControls phone={phone} loan={loan} act={act} onFailure={setFailure} />
        </Stack>
      </div>
    </div>
  );
}
