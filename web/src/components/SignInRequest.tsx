import { useState, type ReactElement } from "react";
import { CheckIcon, CloudIcon, KeyRoundIcon, XIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle, Button, RelativeTime, Stack, Text } from "@alexgorbatchev/shadcn";
import { RequestError } from "../lib/RequestError";
import type { ISignIn } from "../types";
import { useFleetActions } from "../hooks/useFleetActions";

interface ISignInRequestProps {
  signIn: ISignIn;
  /** Whether any phone is kept off the home network, which is all a cloud agent may borrow. */
  hasIsolatedPhone: boolean;
}

/** Somebody who wants to use the fleet and needs the owner's word. */
export function SignInRequest({ signIn, hasIsolatedPhone }: ISignInRequestProps): ReactElement {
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
    <Alert variant="info" role="group" aria-label={`Sign-in of ${name}`} data-testid="SignInRequest">
      <KeyRoundIcon aria-hidden="true" />
      <AlertTitle>{isHost ? `${name} wants to lend its phones` : `${name} wants to borrow phones`}</AlertTitle>
      <AlertDescription>
        <Stack gap="control">
          <Text render={<span />} size="sm">
            Its code is <strong>{code}</strong>, sent <RelativeTime value={createdAt} />. Only approve it if {name}{" "}
            shows you the same code.
          </Text>
          {!isHost && (
            <Text render={<span />} size="sm">
              Your own machine may borrow every phone. A cloud agent may only borrow phones that cannot reach your home
              network{hasIsolatedPhone ? "." : ", and you have none like that yet."}
            </Text>
          )}
          <Stack direction="horizontal" gap="control" wrap>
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
          </Stack>
          {error && (
            <Text size="sm" tone="destructive" role="alert">
              {error}
            </Text>
          )}
        </Stack>
      </AlertDescription>
    </Alert>
  );
}
