import { useState, type ReactElement } from "react";
import { CheckIcon, CloudIcon, KeyRoundIcon, XIcon } from "lucide-react";
import { Button, RelativeTime, Text } from "@alexgorbatchev/shadcn";
import { RequestError } from "../lib/RequestError";
import type { ISignIn } from "../types";
import { useFleetActions } from "../hooks/useFleetActions";
import { RequestCard } from "./RequestCard";

interface ISignInRequestProps {
  signIn: ISignIn;
  /** Whether any phone is kept off the home network, which is all a cloud agent may borrow. */
  hasIsolatedPhone: boolean;
  /** Its link opened the page, so the owner came to answer it. */
  isLinked?: boolean;
}

/** Somebody who wants to use the fleet and needs the owner's word. */
export function SignInRequest({ signIn, hasIsolatedPhone, isLinked }: ISignInRequestProps): ReactElement {
  const { change } = useFleetActions();
  const [error, setError] = useState<string>();
  const [isBusy, setIsBusy] = useState(false);
  const { code, name, host: isHost, created_at: createdAt } = signIn;
  const answer = async (isApproved: boolean, isOutside: boolean): Promise<void> => {
    setIsBusy(true);
    setError(undefined);
    try {
      await change((api) => api.answerSignIn(code, isApproved, isOutside));
    } catch (failure) {
      setError(RequestError.messageOf(failure));
      setIsBusy(false);
    }
  };
  return (
    <div role="group" aria-label={`Sign-in of ${name}`} data-testid="SignInRequest">
      <RequestCard
        title={isHost ? `${name} wants to lend its phones` : `${name} wants to borrow phones`}
        icon={KeyRoundIcon}
        isExpected={isLinked}
        actions={
          <>
            <Button disabled={isBusy} onClick={() => void answer(true, false)}>
              <CheckIcon aria-hidden="true" data-icon="inline-start" />
              {isHost ? "Approve" : "Approve as my machine"}
            </Button>
            {!isHost && (
              <Button variant="outline" disabled={isBusy} onClick={() => void answer(true, true)}>
                <CloudIcon aria-hidden="true" data-icon="inline-start" />
                Approve as cloud agent
              </Button>
            )}
            <Button variant="outline" disabled={isBusy} onClick={() => void answer(false, false)}>
              <XIcon aria-hidden="true" data-icon="inline-start" />
              Refuse
            </Button>
          </>
        }
        error={error}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 rounded-sm bg-secondary px-3 py-2">
          <strong className="text-lg tracking-widest">{code}</strong>
          <Text render={<span />} size="sm" tone="muted">
            sent <RelativeTime value={createdAt} />
          </Text>
        </div>
        <Text size="sm">Only approve it if {name} shows you the same code.</Text>
        {!isHost && (
          <Text size="sm" tone="muted">
            Your own machine may borrow every phone. A cloud agent may only borrow phones that cannot reach your home
            network{hasIsolatedPhone ? "." : ", and you have none like that yet."}
          </Text>
        )}
      </RequestCard>
    </div>
  );
}
