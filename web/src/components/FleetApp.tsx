import { useState, useSyncExternalStore, type ReactElement } from "react";
import {
  Container,
  ErrorAlert,
  LoadState,
  PageHeader,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ThemeToggle,
} from "@alexgorbatchev/shadcn";
import { FleetContext, type Ask } from "../lib/FleetContext";
import { RequestError } from "../lib/RequestError";
import type { IFleet, IFleetApi, ILiveStore } from "../types";
import { AccessPanel } from "./AccessPanel";
import { LoansPanel } from "./LoansPanel";
import { PhonesPanel } from "./PhonesPanel";
import { Requests } from "./Requests";

interface IFleetAppProps {
  api: IFleetApi;
  store: ILiveStore<IFleet>;
  /** The code of the sign-in whose link opened the page. */
  code?: string;
}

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
  return (
    <FleetContext value={{ api, change, attempt }}>
      <Container width="xl" padding="panel" data-testid="FleetApp--page">
        <Stack gap="section">
          <PageHeader title="Android Fleet" description="The phones your agents can borrow" />
          {failure && <ErrorAlert title="That did not work">{failure}</ErrorAlert>}
          <LoadState
            state={{ ...snapshot, refetch: store.refetch }}
            label="phones"
            describeError={(error) =>
              snapshot.data
                ? `${RequestError.messageOf(error)} What you see is from the last update.`
                : RequestError.messageOf(error)
            }
          >
            {(fleet) => (
              <Stack gap="section" render={<main />}>
                <Requests fleet={fleet} code={code} />
                <Tabs defaultValue="phones">
                  <Stack gap="panel">
                    <TabsList aria-label="Sections">
                      <TabsTrigger value="phones">Phones</TabsTrigger>
                      <TabsTrigger value="loans">Loans</TabsTrigger>
                      <TabsTrigger value="access">Access</TabsTrigger>
                    </TabsList>
                    <TabsContent value="phones">
                      <PhonesPanel fleet={fleet} />
                    </TabsContent>
                    <TabsContent value="loans">
                      <LoansPanel loans={fleet.loans} />
                    </TabsContent>
                    <TabsContent value="access">
                      <AccessPanel fleet={fleet} />
                    </TabsContent>
                  </Stack>
                </Tabs>
              </Stack>
            )}
          </LoadState>
          <Stack direction="horizontal" render={<footer />}>
            <ThemeToggle display="label" spacing={0} />
          </Stack>
        </Stack>
      </Container>
    </FleetContext>
  );
}
