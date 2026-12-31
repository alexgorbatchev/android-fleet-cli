import { useId, useState, type ReactElement } from "react";
import {
  RelativeTime,
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
  Stack,
  Text,
} from "@alexgorbatchev/shadcn";
import { CirclePauseIcon, PlayIcon, UnplugIcon, type LucideIcon } from "lucide-react";
import { describePhone } from "../lib/formatUtils";
import type { IPhone, IPhoneProps } from "../types";
import { BatteryText } from "./BatteryText";
import { LivePhone } from "./LivePhone";
import { LoanLink } from "./LoanLink";
import { PhoneMenu } from "./PhoneMenu";
import { PhonePicture } from "./PhonePicture";
import { ToneLabel } from "./ToneLabel";

export function PhoneCard({ phone, loan }: IPhoneProps): ReactElement {
  const titleId = useId();
  const [isLive, setIsLive] = useState(false);
  const isConnected = phone.seen_at === 0;
  const watch = (): void => setIsLive(true);
  return (
    <Card size="sm" role="region" aria-labelledby={titleId} data-testid="PhoneCard">
      <CardHeader>
        <CardTitle id={titleId}>{phone.name}</CardTitle>
        <CardAction>
          <PhoneMenu phone={phone} onWatch={isConnected ? watch : undefined} />
        </CardAction>
      </CardHeader>
      <CardContent>
        <Stack direction="horizontal" gap="panel" align="start">
          {isConnected ? (
            <button
              type="button"
              className="relative shrink-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`Watch ${phone.name} live`}
              onClick={watch}
            >
              <PhonePicture phone={phone} />
              <span className="absolute end-1 bottom-1 rounded-full border border-border bg-background/90 p-1.5 text-foreground">
                <PlayIcon aria-hidden="true" size={16} />
              </span>
            </button>
          ) : (
            <PhonePicture phone={phone} />
          )}
          <Stack gap="control" grow>
            <ToneLabel tone={phone.tone} icon={iconOf(phone)}>
              {phone.status}
            </ToneLabel>
            {phone.trouble && <Text size="sm">{phone.trouble}</Text>}
            {loan && <LoanLink loan={loan} />}
            <Text size="sm" tone="muted">
              {describePhone(phone)}
            </Text>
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
          </Stack>
        </Stack>
        <LivePhone phone={phone} loan={loan} isOpen={isLive} onOpenChange={setIsLive} />
      </CardContent>
    </Card>
  );
}

/** Tells the two reasons apart for which a phone is not lent. */
function iconOf({ paused: isPaused, seen_at: seenAt }: IPhone): LucideIcon | undefined {
  if (seenAt > 0) return UnplugIcon;
  return isPaused ? CirclePauseIcon : undefined;
}
