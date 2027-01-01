import type { ReactElement, ReactNode } from "react";
import { CheckIcon, CircleDashedIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, Text } from "@alexgorbatchev/shadcn";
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
          <div className="flex flex-col gap-4" data-testid="ConnectGuide--body">
            <ol aria-label="Steps" className="flex flex-col">
              {steps.map(({ title, description, isDone }, index) => (
                <li key={title} className="group relative flex gap-3 pb-4 last:pb-0">
                  <span
                    aria-hidden="true"
                    className="absolute start-3.5 top-7 bottom-0 border-s border-border group-last:hidden"
                  />
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-medium ${isDone ? "border-success text-success" : "border-input text-muted-foreground"}`}
                  >
                    {isDone === undefined && index + 1}
                    {isDone === true && <CheckIcon role="img" aria-label="Done" size={16} />}
                    {isDone === false && <CircleDashedIcon role="img" aria-label="Not done yet" size={16} />}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <Text weight="medium">{title}</Text>
                    <Text size="sm" tone="muted">
                      {description}
                    </Text>
                  </div>
                </li>
              ))}
            </ol>
            {newPhones.map((phone) => (
              <NewPhoneItem key={phone.serial} phone={phone} />
            ))}
          </div>
        </ScrollBody>
      </DialogContent>
    </Dialog>
  );
}
