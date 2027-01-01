import type { ReactElement } from "react";
import { SmartphoneIcon } from "lucide-react";
import type { IPhone } from "../types";
import { useFleetActions } from "../hooks/useFleetActions";

interface IPhonePictureProps {
  phone: IPhone;
  size?: "thumb" | "small" | "large";
}

const SIZES = {
  thumb: { body: "w-10 rounded-[6px] p-0.5", screen: "rounded-[4px]" },
  small: {
    body: "w-24 rounded-[14px] p-1 sm:w-36 sm:rounded-[20px] sm:p-1.5",
    screen: "rounded-[10px] sm:rounded-[14px]",
  },
  large: {
    body: "w-20 rounded-[12px] p-1 md:w-44 md:rounded-[24px] md:p-2",
    screen: "rounded-[8px] md:rounded-[16px]",
  },
};

/** The last picture of the phone's screen, in a phone of that screen's shape. It fades while the phone is away. */
export function PhonePicture({ phone, size = "small" }: IPhonePictureProps): ReactElement {
  const { api } = useFleetActions();
  const { facts, shot_at: shotAt, seen_at: seenAt } = phone;
  const { body, screen } = SIZES[size];
  return (
    <div className={`${body} shrink-0 border border-device-edge bg-device shadow-sm`} data-testid="PhonePicture">
      <div
        className={`${screen} flex items-center justify-center overflow-hidden text-device-ink`}
        style={{ aspectRatio: facts ? `${facts.width} / ${facts.height}` : "9 / 20" }}
      >
        {shotAt > 0 ? (
          <img
            className={`size-full object-cover ${seenAt > 0 ? "opacity-50 grayscale" : ""}`}
            src={api.phonePictureUrl(phone)}
            alt={`Screen of ${phone.name}`}
            loading="lazy"
          />
        ) : (
          <SmartphoneIcon role="img" aria-label="No picture yet" size="50%" />
        )}
      </div>
    </div>
  );
}
