import { useId, useState, type ReactElement } from "react";
import { Alert, AlertDescription, AlertTitle } from "@alexgorbatchev/shadcn";
import type { IFleet } from "../types";
import { SignInRequest } from "./SignInRequest";
import { TimeRequest } from "./TimeRequest";

interface IRequestsProps {
  fleet: IFleet;
  /** The code of the sign-in whose link opened the page. */
  code?: string;
}

/** Everything that waits for the owner's word. */
export function Requests({ fleet, code }: IRequestsProps): ReactElement | null {
  const titleId = useId();
  const [isLinkStale] = useState(() => code !== undefined && !fleet.sign_ins.some((signIn) => signIn.code === code));
  const signIns = fleet.sign_ins.toSorted((a, b) => Number(b.code === code) - Number(a.code === code));
  const asks = fleet.loans.flatMap((loan) =>
    loan.ask?.state === "waiting" && loan.state !== "ended" && loan.state !== "cleaning"
      ? [{ loan, ask: loan.ask }]
      : [],
  );
  if (!isLinkStale && signIns.length === 0 && asks.length === 0) return null;
  return (
    <section
      aria-labelledby={titleId}
      className="flex w-full flex-col gap-3 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:w-88 lg:shrink-0 lg:overflow-y-auto"
      data-testid="Requests"
    >
      <h2 id={titleId} className="flex min-h-control items-center text-base font-semibold">
        Waiting for you
      </h2>
      {isLinkStale && (
        <Alert variant="warning">
          <AlertTitle>This sign-in link no longer works</AlertTitle>
          <AlertDescription>
            It was answered already, or it is too old. Run the command that printed it again to get a new one.
          </AlertDescription>
        </Alert>
      )}
      {signIns.map((signIn) => (
        <SignInRequest
          key={signIn.code}
          signIn={signIn}
          isLinked={signIn.code === code}
          hasIsolatedPhone={fleet.phones.some(({ isolated }) => isolated)}
        />
      ))}
      {asks.map(({ loan, ask }) => (
        <TimeRequest key={loan.id} loan={loan} ask={ask} />
      ))}
    </section>
  );
}
