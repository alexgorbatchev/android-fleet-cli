import { useRef, type ReactElement } from "react";
import {
  DescriptionDetails,
  DescriptionList,
  DescriptionListItem,
  DescriptionTerm,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Stack,
  Text,
} from "@alexgorbatchev/shadcn";
import type { IPhone } from "../types";
import { FeatureTree } from "./FeatureTree";
import { PhonePicture } from "./PhonePicture";
import { ScrollBody } from "./ScrollBody";

interface IPhoneDetailsProps {
  phone: IPhone;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/** Everything a borrower can ask a phone for. */
export function PhoneDetails({ phone, isOpen, onOpenChange }: IPhoneDetailsProps): ReactElement {
  // The focus starts on the dialog: the first control is far down, and would scroll the phone out of a narrow view.
  const popup = useRef<HTMLDivElement>(null);
  const { facts } = phone;
  const rows = [
    ["Serial number", phone.serial],
    ["Cloud agents", phone.isolated ? "Allowed" : "Not allowed, because it can reach your home network"],
    ...(facts
      ? [
          ["Model", facts.model],
          ["Android", `${facts.android} (API ${facts.sdk}), patched ${facts.patch}`],
          ["Processor", facts.abis.join(", ")],
          ["Graphics", facts.gpu],
          ["Screen", `${facts.width} × ${facts.height}`],
          ["Memory", `${Math.ceil(facts.ram_mb / 1024)} GB`],
          ["Build", facts.build],
        ]
      : []),
  ];
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent ref={popup} size="wide" initialFocus={popup}>
        <DialogHeader>
          <DialogTitle>{phone.name}</DialogTitle>
          <DialogDescription>
            What it is and what it can do. An agent can ask for a phone that has what it needs.
          </DialogDescription>
        </DialogHeader>
        <ScrollBody>
          <div
            className="grid gap-4 md:grid-cols-[auto_minmax(0,1fr)] md:items-start md:gap-6"
            data-testid="PhoneDetails--body"
          >
            <div className="flex justify-center rounded-sm bg-bench p-4 md:sticky md:top-0 md:p-6">
              <PhonePicture phone={phone} size="large" />
            </div>
            <Stack gap="panel">
              <DescriptionList orientation="aligned" aria-label={`About ${phone.name}`}>
                {rows.map(([term, details]) => (
                  <DescriptionListItem key={term}>
                    <DescriptionTerm>{term}</DescriptionTerm>
                    <DescriptionDetails>{details}</DescriptionDetails>
                  </DescriptionListItem>
                ))}
              </DescriptionList>
              {facts ? (
                <Stack gap="control" render={<section aria-label="Features" />}>
                  <Text weight="medium">Features</Text>
                  <FeatureTree key={facts.features.join()} features={facts.features} />
                </Stack>
              ) : (
                <Text tone="muted">The rest is read when the phone comes online.</Text>
              )}
            </Stack>
          </div>
        </ScrollBody>
      </DialogContent>
    </Dialog>
  );
}
