import type { ReactElement } from "react";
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
  Grid,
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
      <DialogContent size="wide">
        <DialogHeader>
          <DialogTitle>{phone.name}</DialogTitle>
          <DialogDescription>
            What it is and what it can do. An agent can ask for a phone that has what it needs.
          </DialogDescription>
        </DialogHeader>
        <ScrollBody>
          <Grid columns={{ base: 1, md: 2 }} gap="panel" data-testid="PhoneDetails--body">
            <PhonePicture phone={phone} size="large" />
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
          </Grid>
        </ScrollBody>
      </DialogContent>
    </Dialog>
  );
}
