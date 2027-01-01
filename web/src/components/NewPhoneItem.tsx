import { useState, type ReactElement } from "react";
import { PlusIcon, SmartphoneIcon } from "lucide-react";
import { Button, Text } from "@alexgorbatchev/shadcn";
import type { INewPhone } from "../types";
import { Command } from "./Command";
import { PhoneNameDialog } from "./PhoneNameDialog";
import { useFleetActions } from "../hooks/useFleetActions";

interface INewPhoneItemProps {
  phone: INewPhone;
}

/** A phone somebody plugged in that is not lent to anyone yet. */
export function NewPhoneItem({ phone }: INewPhoneItemProps): ReactElement {
  const { change } = useFleetActions();
  const [isNaming, setIsNaming] = useState(false);
  const label = phone.model || phone.serial;
  return (
    <div
      className="flex flex-wrap items-center gap-3 rounded-md border border-dashed border-input bg-card p-3 sm:px-4"
      data-testid="NewPhoneItem"
    >
      <div className="min-w-[12rem] flex-1">
        <Text weight="medium" iconLine="text" startEnhancer={<SmartphoneIcon aria-hidden="true" size={16} />}>
          New phone: {label}
        </Text>
        <Text size="sm" tone="muted">
          {describe(phone)}
        </Text>
      </div>
      {phone.link === "online" && (
        <Button onClick={() => setIsNaming(true)}>
          <PlusIcon aria-hidden="true" data-icon="inline-start" />
          Add to fleet
        </Button>
      )}
      {isNaming && (
        <PhoneNameDialog
          title={`Add ${label}`}
          initialName={label.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}
          submitLabel="Add phone"
          onSave={(name) => change((api) => api.addPhone(phone.serial, name))}
          onClose={() => setIsNaming(false)}
        />
      )}
    </div>
  );
}

function describe({ link, machine }: INewPhone): ReactElement {
  switch (link) {
    case "online":
      return <>Computer: {machine}. The phone is ready to add.</>;
    case "unauthorized":
      return <>Computer: {machine}. Unlock the phone, choose “Always allow from this computer” and tap “Allow”.</>;
    case "no_permission":
      return (
        <>
          {machine} may not open it. Run <Command>android-fleet host setup</Command> there.
        </>
      );
    case "offline":
      return <>{machine} sees it, but it does not answer. Unplug it and plug it in again.</>;
  }
}
