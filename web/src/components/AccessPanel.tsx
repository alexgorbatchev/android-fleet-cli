import { useState, type ReactElement } from "react";
import { CloudIcon, KeyRoundIcon, MonitorIcon, ServerIcon, type LucideIcon } from "lucide-react";
import { Button, CopyButton, EmptyState, Text } from "@alexgorbatchev/shadcn";
import type { IAccess, IFleetPanelProps, IMachine } from "../types";
import { AccessItem } from "./AccessItem";
import { Command } from "./Command";
import { KeyDialog } from "./KeyDialog";

const SETUP = "android-fleet host setup";
const LIST = "divide-y divide-border overflow-hidden rounded-md border border-border bg-card";

/** Who may use the fleet, and which machines its phones plug into. */
export function AccessPanel({ fleet }: IFleetPanelProps): ReactElement {
  const [isMakingKey, setIsMakingKey] = useState(false);
  const hosts = fleet.access.filter(({ host }) => host);
  const borrowers = fleet.access.filter(({ host }) => !host);
  return (
    <div className="@container" data-testid="AccessPanel">
      <div className="grid gap-8 @4xl:grid-cols-2 @4xl:items-start @4xl:gap-6">
        <section aria-label="Machines with phones" className="flex flex-col gap-3">
          <div className="flex min-h-control items-center">
            <h2 className="text-base font-semibold">Machines with phones</h2>
          </div>
          <div className={LIST}>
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
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4">
              <Text size="sm" tone="muted">
                To add one, run <Command>{SETUP}</Command> on it.
              </Text>
              <CopyButton value={SETUP} label="Copy command" variant="ghost" size="sm" />
            </div>
          </div>
        </section>
        <section aria-label="Borrowers" className="flex flex-col gap-3">
          <div className="flex min-h-control flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Borrowers</h2>
            <Button variant="outline" onClick={() => setIsMakingKey(true)}>
              <KeyRoundIcon aria-hidden="true" data-icon="inline-start" />
              Make an access key
            </Button>
          </div>
          <div className={LIST}>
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
          </div>
        </section>
      </div>
      {isMakingKey && <KeyDialog onClose={() => setIsMakingKey(false)} />}
    </div>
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
