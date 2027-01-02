import { useState, type ReactElement } from "react";
import { CheckIcon, HandIcon } from "lucide-react";
import { Button, ConfirmationDialog } from "@alexgorbatchev/shadcn";
import { PHONE_KEYS } from "../constants";
import { useFleetActions } from "../hooks/useFleetActions";
import { RequestError } from "../lib/RequestError";
import type { Act, IPhoneProps, IPhoneUse } from "../types";
import { TakeOverDialog } from "./TakeOverDialog";

interface ILiveHandoverProps extends IPhoneProps {
  act: Act;
}

/** Takes a phone out of an agent's hands and gives it back: the one action beside the phone's name. */
export function LiveHandover({ phone, loan, act }: ILiveHandoverProps): ReactElement {
  const { api, change } = useFleetActions();
  const [isAsking, setIsAsking] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  const takeOver = async (purpose: IPhoneUse): Promise<void> => {
    await change((server) => server.takeOver(phone.serial, purpose));
    act({ kind: "key", key: PHONE_KEYS.wake });
  };

  if (!loan?.taken) {
    return (
      <div className="shrink-0" data-testid="LiveHandover">
        {/* The server refuses to hand over a phone during its cleanup. */}
        {loan?.state !== "cleaning" && (
          <Button size="xs" onClick={() => setIsAsking(true)}>
            <HandIcon aria-hidden="true" data-icon="inline-start" />
            {loan ? "Take over" : "Use this phone"}
          </Button>
        )}
        {isAsking && (
          <TakeOverDialog phone={phone} loan={loan} onTakeOver={takeOver} onClose={() => setIsAsking(false)} />
        )}
      </div>
    );
  }
  return (
    <div className="shrink-0" data-testid="LiveHandover">
      {loan.state === "active" && (
        <Button size="xs" onClick={() => setIsFinishing(true)}>
          <CheckIcon aria-hidden="true" data-icon="inline-start" />
          Finish
        </Button>
      )}
      <ConfirmationDialog
        open={isFinishing}
        onOpenChange={setIsFinishing}
        title={`Finish using ${phone.name}?`}
        description="The phone will be available to borrow after cleanup removes apps and files added since it was last free. Cleanup also starts 10 minutes after you close the live view."
        confirmLabel="Finish"
        onConfirm={() => change(() => api.endLoan(loan.id))}
        renderError={RequestError.messageOf}
      />
    </div>
  );
}
