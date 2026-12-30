import type { ReactElement } from "react";
import { SmartphoneIcon } from "lucide-react";
import type { IPhone } from "../types";
import { useFleetActions } from "../hooks/useFleetActions";

interface IPhonePictureProps {
  phone: IPhone;
  size?: "small" | "large";
}

const WIDTHS = { small: "w-24", large: "w-40 md:w-full md:max-w-64" };

/** The last picture of the phone's screen, in the shape of that screen. */
export function PhonePicture({ phone, size = "small" }: IPhonePictureProps): ReactElement {
  const { api } = useFleetActions();
  const { facts, shot_at: shotAt } = phone;
  return (
    <div
      className={`${WIDTHS[size]} flex shrink-0 items-center justify-center overflow-hidden border border-border bg-muted text-muted-foreground`}
      style={{ aspectRatio: facts ? `${facts.width} / ${facts.height}` : "9 / 20" }}
      data-testid="PhonePicture"
    >
      {shotAt > 0 ? (
        <img
          className="size-full object-cover"
          src={api.phonePictureUrl(phone)}
          alt={`Screen of ${phone.name}`}
          loading="lazy"
        />
      ) : (
        <SmartphoneIcon role="img" aria-label="No picture yet" />
      )}
    </div>
  );
}
