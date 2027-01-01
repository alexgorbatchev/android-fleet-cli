import { useState, useSyncExternalStore, type ReactElement } from "react";
import { ErrorAlert, LoadState, Skeleton, Tabs, TabsContent, ThemeMenu } from "@alexgorbatchev/shadcn";
import { FleetContext, type Ask } from "../lib/FleetContext";
import { RequestError } from "../lib/RequestError";
import type { IFleet, IFleetApi, ILiveStore } from "../types";
import { AccessPanel } from "./AccessPanel";
import { FleetNav } from "./FleetNav";
import { LoansPanel } from "./LoansPanel";
import { PhonesPanel } from "./PhonesPanel";
import { Requests } from "./Requests";
import { ToneLabel } from "./ToneLabel";

interface IFleetAppProps {
  api: IFleetApi;
  store: ILiveStore<IFleet>;
  /** The code of the sign-in whose link opened the page. */
  code?: string;
}

const PLACEHOLDERS = ["first", "second", "third"];

export function FleetApp({ api, store, code }: IFleetAppProps): ReactElement {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const [failure, setFailure] = useState<string>();
  const change = async (ask: Ask): Promise<void> => {
    setFailure(undefined);
    store.replace(await ask(api));
  };
  const attempt = (ask: Ask): void => {
    change(ask).catch((error: unknown) => setFailure(RequestError.messageOf(error)));
  };
  const currentLoans = snapshot.data?.loans.filter(({ state }) => state !== "ended") ?? [];
  const isStale = snapshot.data !== undefined && Boolean(snapshot.error);
  return (
    <FleetContext value={{ api, change, attempt }}>
      <Tabs defaultValue="phones">
        <div
          className="flex min-h-dvh flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0"
          data-testid="FleetApp--page"
        >
          <header className="sticky top-0 z-30 border-b border-border bg-card">
            <div className="mx-auto flex h-14 max-w-[100rem] items-center gap-3 px-4 md:gap-8 md:px-6">
              <div className="flex min-w-0 items-center gap-2.5">
                <BrandMark />
                <h1 className="truncate text-base font-semibold">Android Fleet</h1>
              </div>
              <FleetNav loanCount={currentLoans.length} />
              <div className="ms-auto flex shrink-0 items-center gap-2">
                {isStale && <ToneLabel tone="warn">Not updating</ToneLabel>}
                <ThemeMenu align="end" />
              </div>
            </div>
          </header>
          <div className="mx-auto flex w-full max-w-[100rem] flex-1 flex-col gap-4 px-4 py-4 md:px-6 md:py-6">
            {failure && <ErrorAlert title="That did not work">{failure}</ErrorAlert>}
            <LoadState
              state={{ ...snapshot, refetch: store.refetch }}
              label="phones"
              loading={<FleetPlaceholder />}
              describeError={(error) =>
                snapshot.data
                  ? `${RequestError.messageOf(error)} What you see is from the last update.`
                  : RequestError.messageOf(error)
              }
            >
              {(fleet) => (
                <div className="flex flex-col gap-6 lg:flex-row-reverse lg:items-start">
                  <Requests fleet={fleet} code={code} />
                  <main className="w-full min-w-0 flex-1">
                    <TabsContent value="phones">
                      <PhonesPanel fleet={fleet} />
                    </TabsContent>
                    <TabsContent value="loans">
                      <LoansPanel loans={fleet.loans} phones={fleet.phones} />
                    </TabsContent>
                    <TabsContent value="access">
                      <AccessPanel fleet={fleet} />
                    </TabsContent>
                  </main>
                </div>
              )}
            </LoadState>
          </div>
        </div>
      </Tabs>
    </FleetContext>
  );
}

/** Three phones side by side, the middle one lent out, as in the page's icon. */
function BrandMark(): ReactElement {
  return (
    <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
      <g fill="none" strokeWidth="2">
        <rect x="4.5" y="8" width="9" height="16" rx="2" className="stroke-muted-foreground" />
        <rect x="18.5" y="8" width="9" height="16" rx="2" className="stroke-muted-foreground" />
        <rect x="10.5" y="5" width="11" height="22" rx="2.5" className="fill-card stroke-primary" />
        <path d="M14.5 23.5h3" strokeLinecap="round" className="stroke-primary" />
      </g>
    </svg>
  );
}

/** Holds the phones' places until the first answer. */
function FleetPlaceholder(): ReactElement {
  return (
    <div role="status" aria-label="Loading phones" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {PLACEHOLDERS.map((place) => (
        <div key={place} className="flex gap-4 rounded-md border border-border bg-card p-4 sm:flex-col sm:items-center">
          <div className="flex h-52 w-24 sm:h-80 sm:w-36">
            <Skeleton />
          </div>
          <div className="flex h-5 flex-1 sm:w-full sm:flex-none">
            <Skeleton />
          </div>
        </div>
      ))}
    </div>
  );
}
