import type { ReactElement, ReactNode } from "react";
import { CircleCheckIcon, CircleDashedIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  Stack,
  Text,
} from "@alexgorbatchev/shadcn";
import type { INewPhone } from "../types";
import { Command } from "./Command";
import { NewPhoneItem } from "./NewPhoneItem";
import { ScrollBody } from "./ScrollBody";

interface IConnectGuideProps {
  newPhones: INewPhone[];
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

interface IGuideStep {
  title: string;
  description: ReactNode;
  /** Whether it was done, when that can be seen from here. */
  isDone?: boolean;
}

/** How to connect a phone. The steps that can be seen from here are ticked off as they happen. */
export function ConnectGuide({ newPhones, isOpen, onOpenChange }: IConnectGuideProps): ReactElement {
  const isPluggedIn = newPhones.length > 0;
  const isTrusted = newPhones.some(({ link }) => link === "online");
  const steps: IGuideStep[] = [
    {
      title: "Turn off the screen lock",
      description: "Under Settings, Security, choose None. Tests cannot get past a PIN.",
    },
    {
      title: "Turn on USB debugging",
      description:
        "Under Settings, About phone, tap Build number seven times. Then turn on USB debugging under System, Developer options.",
    },
    {
      title: "Join a guest Wi-Fi and forget your home Wi-Fi",
      description: "Only needed for cloud agents: they may only borrow phones that cannot reach your home network.",
    },
    {
      title: "Plug it into one of your machines",
      description: (
        <>
          Run <Command>android-fleet host setup</Command> on that machine first, once.
        </>
      ),
      isDone: isPluggedIn,
    },
    {
      title: "Trust the machine",
      description: "On the phone, choose “Always allow from this computer” and tap “Allow”.",
      isDone: isTrusted,
    },
  ];
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent size="wide">
        <DialogHeader>
          <DialogTitle>Connect a phone</DialogTitle>
          <DialogDescription>
            Do steps 1 to 3 on the phone. The last two are ticked off when they are done. You can unplug a phone at any
            time.
          </DialogDescription>
        </DialogHeader>
        <ScrollBody>
          <Stack gap="panel" data-testid="ConnectGuide--body">
            <ItemGroup aria-label="Steps">
              {steps.map(({ title, description, isDone }, index) => (
                <Item key={title} size="xs" variant="flush" role="listitem">
                  <ItemMedia variant="icon">
                    {isDone === undefined && (
                      <Text render={<span />} size="sm" tone="muted">
                        {index + 1}.
                      </Text>
                    )}
                    {isDone === true && <CircleCheckIcon role="img" aria-label="Done" />}
                    {isDone === false && <CircleDashedIcon role="img" aria-label="Not done yet" />}
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle wrap>{title}</ItemTitle>
                    <ItemDescription wrap>{description}</ItemDescription>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
            {newPhones.map((phone) => (
              <NewPhoneItem key={phone.serial} phone={phone} />
            ))}
          </Stack>
        </ScrollBody>
      </DialogContent>
    </Dialog>
  );
}
