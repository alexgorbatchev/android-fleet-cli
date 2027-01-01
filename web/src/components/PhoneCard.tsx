import { useId, useState, type ReactElement } from "react";
import { IconText, RelativeTime, Text } from "@alexgorbatchev/shadcn";
import { CirclePauseIcon, PlayIcon, UnplugIcon, type LucideIcon } from "lucide-react";
import { describePhone } from "../lib/formatUtils";
import type { IPhone, IPhoneProps } from "../types";
import { BatteryText } from "./BatteryText";
import { LivePhone } from "./LivePhone";
import { LoanLink } from "./LoanLink";
import { PhoneMenu } from "./PhoneMenu";
import { PhonePicture } from "./PhonePicture";
import { ToneLabel } from "./ToneLabel";

/** One phone on its bench: what it shows, how it is and who has it. Beside each other in a narrow window, else stacked. */
export function PhoneCard({ phone, loan }: IPhoneProps): ReactElement {
  const titleId = useId();
  const [isLive, setIsLive] = useState(false);
  const isConnected = phone.seen_at === 0;
  const watch = (): void => setIsLive(true);
  return (
    <section
      aria-labelledby={titleId}
      className="relative flex flex-col overflow-hidden rounded-md border border-border bg-card"
      data-testid="PhoneCard"
    >
      <div className="grid flex-1 grid-cols-[auto_minmax(0,1fr)] sm:grid-cols-1 sm:grid-rows-[auto_1fr]">
        <div className="flex items-center justify-center bg-bench p-2 sm:pt-14 sm:pb-6">
          {isConnected ? (
            <button
              type="button"
              className="group relative cursor-pointer rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:rounded-[20px]"
              aria-label={`Watch ${phone.name} live`}
              onClick={watch}
            >
              <PhonePicture phone={phone} />
              <span className="absolute inset-x-0 bottom-3 flex justify-center sm:bottom-4">
                <span className="rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-sm group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                  <IconText line="text" startEnhancer={<PlayIcon aria-hidden="true" size="1em" fill="currentColor" />}>
                    Watch
                  </IconText>
                </span>
              </span>
            </button>
          ) : (
            <PhonePicture phone={phone} />
          )}
        </div>
        <div className="flex min-w-0 flex-col items-start gap-2 p-3 sm:px-4">
          <div className="max-w-full pe-10 sm:pe-0">
            <h3 id={titleId} className="text-base font-semibold wrap-anywhere">
              {phone.name}
            </h3>
            <Text size="sm" tone="muted">
              {describePhone(phone)}
            </Text>
          </div>
          <div className="max-w-full sm:absolute sm:start-3 sm:top-3 sm:pe-14">
            <ToneLabel tone={phone.tone} icon={iconOf(phone)} variant="chip">
              {phone.status}
            </ToneLabel>
          </div>
          {phone.trouble && <Text size="sm">{phone.trouble}</Text>}
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {phone.battery && isConnected && <BatteryText battery={phone.battery} />}
            {phone.machine && (
              <Text size="sm" tone="muted">
                {phone.seen_at > 0 ? (
                  <>
                    Computer: {phone.machine}. Phone last seen{" "}
                    <span className="whitespace-nowrap">
                      <RelativeTime value={phone.seen_at} />
                    </span>
                  </>
                ) : (
                  `Computer: ${phone.machine}`
                )}
              </Text>
            )}
          </div>
        </div>
      </div>
      <div className="absolute end-2 top-2">
        <PhoneMenu phone={phone} onWatch={isConnected ? watch : undefined} />
      </div>
      {loan && <LoanLink loan={loan} />}
      <LivePhone phone={phone} loan={loan} isOpen={isLive} onOpenChange={setIsLive} />
    </section>
  );
}

/** Tells the two reasons apart for which a phone is not lent. */
function iconOf({ paused: isPaused, seen_at: seenAt }: IPhone): LucideIcon | undefined {
  if (seenAt > 0) return UnplugIcon;
  return isPaused ? CirclePauseIcon : undefined;
}
