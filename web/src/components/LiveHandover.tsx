import { useState, type ReactElement } from "react";
import { CheckIcon, HandIcon } from "lucide-react";
import { Button, ConfirmationDialog } from "@alexgorbatchev/shadcn";
import { PHONE_KEYS } from "../constants";
import { useFleetActions } from "../hooks/useFleetActions";
import { RequestError } from "../lib/RequestError";
import type { Act, IPhoneProps } from "../types";

interface ILiveHandoverProps extends IPhoneProps {
  act: Act;
  onFailure: (message: string | undefined) => void;
}

/** Takes a phone out of an agent's hands and gives it back: the one action beside the phone's name. */
export function LiveHandover({ phone, loan, act, onFailure }: ILiveHandoverProps): ReactElement {
  const { api, change } = useFleetActions();
  const [isBusy, setIsBusy] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  const takeOver = async (): Promise<void> => {
    await change((server) => server.takeOver(phone.serial));
    act({ kind: "key", key: PHONE_KEYS.wake });
  };
  const startUsing = async (): Promise<void> => {
    setIsBusy(true);
    onFailure(undefined);
    try {
      await takeOver();
    } catch (error) {
      onFailure(RequestError.messageOf(error));
    } finally {
      setIsBusy(false);
    }
  };

  if (!loan?.taken) {
    return (
      <div className="shrink-0" data-testid="LiveHandover">
        {/* The server refuses to hand over a phone during its cleanup. */}
        {loan?.state !== "cleaning" && (
          <Button size="sm" loading={isBusy} onClick={() => (loan ? setIsAsking(true) : void startUsing())}>
            <HandIcon aria-hidden="true" data-icon="inline-start" />
            {loan ? "Take over" : "Use this phone"}
          </Button>
        )}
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
      </div>
    );
  }
  return (
    <div className="shrink-0" data-testid="LiveHandover">
      {loan.state === "active" && (
        <Button size="sm" onClick={() => setIsFinishing(true)}>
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
