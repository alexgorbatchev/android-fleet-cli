import { useState, type ReactElement } from "react";
import { PlusIcon } from "lucide-react";
import { Button, EmptyState, Grid, Stack } from "@alexgorbatchev/shadcn";
import type { IFleetPanelProps } from "../types";
import { ConnectGuide } from "./ConnectGuide";
import { NewPhoneItem } from "./NewPhoneItem";
import { PhoneCard } from "./PhoneCard";

export function PhonesPanel({ fleet }: IFleetPanelProps): ReactElement {
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const { phones, loans, new_phones: newPhones } = fleet;
  const connect = (
    <Button variant="outline" onClick={() => setIsGuideOpen(true)}>
      <PlusIcon aria-hidden="true" data-icon="inline-start" />
      Connect a phone
    </Button>
  );
  return (
    <Stack gap="panel" align="stretch" data-testid="PhonesPanel">
      {!isGuideOpen && newPhones.map((phone) => <NewPhoneItem key={phone.serial} phone={phone} />)}
      {phones.length > 0 ? (
        <>
          <Grid minColumnWidth="md" gap="panel">
            {phones.map((phone) => (
              <PhoneCard key={phone.serial} phone={phone} loan={loans.find(({ id }) => id === phone.loan)} />
            ))}
          </Grid>
          <Stack direction="horizontal">{connect}</Stack>
        </>
      ) : (
        <EmptyState title="No phones yet" description="Phones you add here can be borrowed by your agents.">
          {connect}
        </EmptyState>
      )}
      <ConnectGuide newPhones={newPhones} isOpen={isGuideOpen} onOpenChange={setIsGuideOpen} />
    </Stack>
  );
}
