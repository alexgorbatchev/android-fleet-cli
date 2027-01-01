import { useState, type ReactElement } from "react";
import { PlusIcon } from "lucide-react";
import { Button, EmptyState } from "@alexgorbatchev/shadcn";
import type { IFleetPanelProps, IPhone } from "../types";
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
    <div className="flex flex-col gap-4" data-testid="PhonesPanel">
      {phones.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <FleetCounts phones={phones} />
          {connect}
        </div>
      )}
      {!isGuideOpen && newPhones.map((phone) => <NewPhoneItem key={phone.serial} phone={phone} />)}
      {phones.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-[repeat(auto-fill,minmax(15.5rem,1fr))]">
          {phones.map((phone) => (
            <PhoneCard key={phone.serial} phone={phone} loan={loans.find(({ id }) => id === phone.loan)} />
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-border bg-bench py-10">
          <EmptyState title="No phones yet" description="Phones you add here can be borrowed by your agents.">
            {connect}
          </EmptyState>
        </div>
      )}
      <ConnectGuide newPhones={newPhones} isOpen={isGuideOpen} onOpenChange={setIsGuideOpen} />
    </div>
  );
}

interface IFleetCountsProps {
  phones: IPhone[];
}

/** How many phones are in each state, in the server's words. */
function FleetCounts({ phones }: IFleetCountsProps): ReactElement {
  const statuses = [...new Set(phones.map(({ status }) => status))];
  return (
    <ul aria-label="Phones by state" className="flex flex-wrap items-baseline gap-x-3 gap-y-1 sm:gap-x-5">
      {statuses.map((status) => (
        <li key={status} className="flex items-baseline gap-1.5 sm:gap-2">
          <span className="text-lg leading-none sm:text-2xl font-semibold tabular-nums">
            {phones.filter((phone) => phone.status === status).length}
          </span>{" "}
          <span className="text-xs text-muted-foreground sm:text-sm">{status}</span>
        </li>
      ))}
    </ul>
  );
}
