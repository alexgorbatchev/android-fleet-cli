import { useState, type ReactElement } from "react";
import { PlusIcon, SmartphoneIcon } from "lucide-react";
import { Button, Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@alexgorbatchev/shadcn";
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
    <Item variant="outline" data-testid="NewPhoneItem">
      <ItemMedia variant="icon">
        <SmartphoneIcon aria-hidden="true" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle wrap>New phone: {label}</ItemTitle>
        <ItemDescription wrap>{describe(phone)}</ItemDescription>
      </ItemContent>
      {phone.link === "online" && (
        <ItemActions>
          <Button onClick={() => setIsNaming(true)}>
            <PlusIcon aria-hidden="true" data-icon="inline-start" />
            Add to fleet
          </Button>
        </ItemActions>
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
    </Item>
  );
}

function describe({ link, machine }: INewPhone): ReactElement {
  switch (link) {
    case "online":
      return <>Plugged into the computer {machine} and ready to add.</>;
    case "unauthorized":
      return (
        <>
          Plugged into the computer {machine}. Unlock the phone, choose Always allow from this computer, and tap Allow.
        </>
      );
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
