import { useState, type ReactElement } from "react";
import { Alert, AlertDescription, AlertTitle, Stack } from "@alexgorbatchev/shadcn";
import type { IFleet } from "../types";
import { Command } from "./Command";
import { SignInRequest } from "./SignInRequest";
import { TimeRequest } from "./TimeRequest";

interface IRequestsProps {
  fleet: IFleet;
  /** The code of the sign-in whose link opened the page. */
  code?: string;
}

/** Everything that waits for the owner's word. */
export function Requests({ fleet, code }: IRequestsProps): ReactElement | null {
  const [isLinkStale] = useState(() => code !== undefined && !fleet.sign_ins.some((signIn) => signIn.code === code));
  const signIns = fleet.sign_ins.toSorted((a, b) => Number(b.code === code) - Number(a.code === code));
  const asks = fleet.loans.flatMap((loan) =>
    loan.ask?.state === "waiting" && loan.state !== "ended" && loan.state !== "cleaning"
      ? [{ loan, ask: loan.ask }]
      : [],
  );
  if (!isLinkStale && signIns.length === 0 && asks.length === 0) return null;
  return (
    <Stack gap="panel" render={<section aria-label="Waiting for you" />} data-testid="Requests">
      {isLinkStale && (
        <Alert variant="warning">
          <AlertTitle>This sign-in link no longer works</AlertTitle>
          <AlertDescription>
            It was answered already, or it is too old. Run <Command>android-fleet login</Command> again to get a new
            one.
          </AlertDescription>
        </Alert>
      )}
      {signIns.map((signIn) => (
        <SignInRequest
          key={signIn.code}
          signIn={signIn}
          hasIsolatedPhone={fleet.phones.some(({ isolated }) => isolated)}
        />
      ))}
      {asks.map(({ loan, ask }) => (
        <TimeRequest key={loan.id} loan={loan} ask={ask} />
      ))}
    </Stack>
  );
}
