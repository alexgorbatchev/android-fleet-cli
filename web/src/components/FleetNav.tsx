import type { ReactElement } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { HandshakeIcon, KeyRoundIcon, SmartphoneIcon } from "lucide-react";

interface IFleetNavProps {
  /** How many loans are running or in line now. */
  loanCount: number;
}

/** The page's sections: in the header of a wide window, and within a thumb's reach at the bottom of a narrow one. */
export function FleetNav({ loanCount }: IFleetNavProps): ReactElement {
  const sections = [
    { value: "phones", label: "Phones", Icon: SmartphoneIcon, count: 0 },
    { value: "loans", label: "Loans", Icon: HandshakeIcon, count: loanCount },
    { value: "access", label: "Access", Icon: KeyRoundIcon, count: 0 },
  ];
  return (
    <Tabs.List
      aria-label="Sections"
      render={
        <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:static md:flex md:self-stretch md:border-t-0 md:pb-0" />
      }
      data-testid="FleetNav"
    >
      {sections.map(({ value, label, Icon, count }) => (
        <Tabs.Tab
          key={value}
          value={value}
          render={
            <button
              type="button"
              className="relative flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-muted-foreground outline-none after:absolute after:inset-x-0 after:top-0 after:h-0.5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-active:font-medium data-active:text-primary data-active:after:bg-primary md:min-h-0 md:flex-row md:gap-2 md:px-4 md:text-sm md:after:top-auto md:after:bottom-0"
            />
          }
        >
          <Icon aria-hidden="true" size={18} />
          {label}
          {count > 0 && (
            <span
              aria-hidden="true"
              className="absolute start-[calc(50%+0.75rem)] top-1.5 min-w-4 rounded-full bg-muted px-1 text-center text-xs leading-4 font-medium text-foreground tabular-nums md:static md:min-w-5 md:px-1.5 md:leading-5"
            >
              {count}
            </span>
          )}
        </Tabs.Tab>
      ))}
    </Tabs.List>
  );
}
