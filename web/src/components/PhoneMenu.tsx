import { useState, type ReactElement } from "react";
import { CameraIcon, InfoIcon, MonitorPlayIcon, PauseIcon, PencilIcon, PlayIcon, Trash2Icon } from "lucide-react";
import { ActionsMenu, ConfirmationDialog, MenuGroup, MenuItem, MenuSeparator } from "@alexgorbatchev/shadcn";
import { RequestError } from "../lib/RequestError";
import type { IPhone } from "../types";
import { PhoneDetails } from "./PhoneDetails";
import { PhoneNameDialog } from "./PhoneNameDialog";
import { useFleetActions } from "../hooks/useFleetActions";

interface IPhoneMenuProps {
  phone: IPhone;
  /** Shows the phone's screen live; missing while the phone is not connected. */
  onWatch?: () => void;
}

type OpenDialog = "details" | "rename" | "remove" | null;

/** What the owner can do with a phone. An emulator belongs to its loan, so it can only be looked at. */
export function PhoneMenu({ phone, onWatch }: IPhoneMenuProps): ReactElement {
  const { change, attempt } = useFleetActions();
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const close = (): void => setDialog(null);
  return (
    <div data-testid="PhoneMenu">
      <ActionsMenu
        label={`Actions for ${phone.name}`}
        items={
          <>
            <MenuGroup>
              {onWatch && (
                <MenuItem onClick={onWatch}>
                  <MonitorPlayIcon aria-hidden="true" />
                  Watch live
                </MenuItem>
              )}
              <MenuItem onClick={() => setDialog("details")}>
                <InfoIcon aria-hidden="true" />
                Details
              </MenuItem>
              <MenuItem onClick={() => attempt((api) => api.takePicture(phone.serial))}>
                <CameraIcon aria-hidden="true" />
                New picture
              </MenuItem>
              {!phone.emulator && (
                <>
                  <MenuItem onClick={() => setDialog("rename")}>
                    <PencilIcon aria-hidden="true" />
                    Rename
                  </MenuItem>
                  <MenuItem onClick={() => attempt((api) => api.pausePhone(phone.serial, !phone.paused))}>
                    {phone.paused ? <PlayIcon aria-hidden="true" /> : <PauseIcon aria-hidden="true" />}
                    {phone.paused ? "Resume lending" : "Pause lending"}
                  </MenuItem>
                </>
              )}
            </MenuGroup>
            {!phone.emulator && (
              <>
                <MenuSeparator />
                <MenuGroup>
                  <MenuItem variant="destructive" onClick={() => setDialog("remove")}>
                    <Trash2Icon aria-hidden="true" />
                    Remove from fleet
                  </MenuItem>
                </MenuGroup>
              </>
            )}
          </>
        }
      />
      <PhoneDetails phone={phone} isOpen={dialog === "details"} onOpenChange={close} />
      {dialog === "rename" && (
        <PhoneNameDialog
          title={`Rename ${phone.name}`}
          initialName={phone.name}
          submitLabel="Rename"
          onSave={(name) => change((api) => api.renamePhone(phone.serial, name))}
          onClose={close}
        />
      )}
      <ConfirmationDialog
        open={dialog === "remove"}
        onOpenChange={close}
        title={`Remove ${phone.name}?`}
        description="It can no longer be borrowed. If it is still plugged in, it shows up as a new phone."
        confirmLabel="Remove phone"
        confirmIcon={<Trash2Icon aria-hidden="true" data-icon="inline-start" />}
        onConfirm={() => change((api) => api.removePhone(phone.serial))}
        renderError={RequestError.messageOf}
      />
    </div>
  );
}
