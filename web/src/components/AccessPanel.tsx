import { useState, type ReactElement } from "react";
import { CloudIcon, KeyRoundIcon, MonitorIcon, ServerIcon, type LucideIcon } from "lucide-react";
import { Button, EmptyState, Heading, Stack, Text } from "@alexgorbatchev/shadcn";
import type { IAccess, IFleetPanelProps, IMachine } from "../types";
import { AccessItem } from "./AccessItem";
import { Command } from "./Command";
import { KeyDialog } from "./KeyDialog";

/** Who may use the fleet, and which machines its phones plug into. */
export function AccessPanel({ fleet }: IFleetPanelProps): ReactElement {
  const [isMakingKey, setIsMakingKey] = useState(false);
  const hosts = fleet.access.filter(({ host }) => host);
  const borrowers = fleet.access.filter(({ host }) => !host);
  return (
    <Stack gap="section" data-testid="AccessPanel">
      <Stack gap="control" render={<section aria-label="Machines with phones" />}>
        <Heading level={2} size="base">
          Machines with phones
        </Heading>
        {hosts.map((access) => {
          const machine = fleet.machines.find(({ name }) => name === access.name);
          return (
            <AccessItem
              key={access.id}
              access={access}
              icon={ServerIcon}
              description={machine?.online ? describeMachine(machine) : "Not connected"}
              problem={machine?.error}
              usedAt={machine?.online ? undefined : (machine?.seen_at ?? 0)}
            />
          );
        })}
        <Text size="sm" tone="muted">
          To add one, run <Command>android-fleet host setup</Command> on it.
        </Text>
      </Stack>
      <Stack gap="control" render={<section aria-label="Borrowers" />}>
        <Heading level={2} size="base">
          Borrowers
        </Heading>
        {borrowers.length === 0 && (
          <EmptyState
            title="Nobody yet"
            description={
              <>
                Run <Command>android-fleet login</Command> on a machine, or make an access key.
              </>
            }
          />
        )}
        {borrowers.map((access) => (
          <AccessItem
            key={access.id}
            access={access}
            icon={iconOf(access)}
            description={describe(access)}
            usedAt={access.used_at}
          />
        ))}
        <Stack direction="horizontal">
          <Button variant="outline" onClick={() => setIsMakingKey(true)}>
            <KeyRoundIcon aria-hidden="true" data-icon="inline-start" />
            Make an access key
          </Button>
        </Stack>
      </Stack>
      {isMakingKey && <KeyDialog onClose={() => setIsMakingKey(false)} />}
    </Stack>
  );
}

function iconOf({ key: isKey, outside: isOutside }: IAccess): LucideIcon {
  if (isKey) return KeyRoundIcon;
  return isOutside ? CloudIcon : MonitorIcon;
}

function describeMachine({ version, emulators }: IMachine): string {
  const connection = `Connected, version ${version}`;
  return emulators ? `${connection}. Emulators: ${emulators}` : connection;
}

function describe({ key: isKey, outside: isOutside }: IAccess): string {
  if (isKey) return "Access key, only phones that cannot reach your home network";
  return isOutside ? "Cloud agent, only phones that cannot reach your home network" : "Your machine, every phone";
}
