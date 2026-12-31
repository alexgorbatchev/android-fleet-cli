import { useId, type ReactElement } from "react";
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
import { CirclePauseIcon, UnplugIcon, type LucideIcon } from "lucide-react";
import { describePhone } from "../lib/formatUtils";
import type { ILoan, IPhone } from "../types";
import { BatteryText } from "./BatteryText";
import { LoanLink } from "./LoanLink";
import { PhoneMenu } from "./PhoneMenu";
import { PhonePicture } from "./PhonePicture";
import { ToneLabel } from "./ToneLabel";

interface IPhoneCardProps {
  phone: IPhone;
  loan?: ILoan;
}

export function PhoneCard({ phone, loan }: IPhoneCardProps): ReactElement {
  const titleId = useId();
  return (
    <Card size="sm" role="region" aria-labelledby={titleId} data-testid="PhoneCard">
      <CardHeader>
        <CardTitle id={titleId}>{phone.name}</CardTitle>
        <CardAction>
          <PhoneMenu phone={phone} />
        </CardAction>
      </CardHeader>
      <CardContent>
        <Stack direction="horizontal" gap="panel" align="start">
          <PhonePicture phone={phone} />
          <Stack gap="control" grow>
            <ToneLabel tone={phone.tone} icon={iconOf(phone)}>
              {phone.status}
            </ToneLabel>
            {phone.trouble && <Text size="sm">{phone.trouble}</Text>}
            {loan && <LoanLink loan={loan} />}
            <Text size="sm" tone="muted">
              {describePhone(phone)}
            </Text>
            {phone.battery && phone.seen_at === 0 && <BatteryText battery={phone.battery} />}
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
      </CardContent>
    </Card>
  );
}

/** Tells the two reasons apart for which a phone is not lent. */
function iconOf({ paused: isPaused, seen_at: seenAt }: IPhone): LucideIcon | undefined {
  if (seenAt > 0) return UnplugIcon;
  return isPaused ? CirclePauseIcon : undefined;
}
