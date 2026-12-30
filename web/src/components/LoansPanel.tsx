import type { ReactElement } from "react";
import { EmptyState, Heading, Stack } from "@alexgorbatchev/shadcn";
import type { ILoan } from "../types";
import { LoanItem } from "./LoanItem";

interface ILoansPanelProps {
  loans: ILoan[];
}

export function LoansPanel({ loans }: ILoansPanelProps): ReactElement {
  if (loans.length === 0) {
    return <EmptyState title="No loans yet" description="When an agent borrows a phone, its loan shows up here." />;
  }
  const groups = [
    { title: "Now", loans: loans.filter(({ state }) => state !== "ended") },
    { title: "Earlier", loans: loans.filter(({ state }) => state === "ended") },
  ];
  return (
    <Stack gap="section" data-testid="LoansPanel">
      {groups
        .filter((group) => group.loans.length > 0)
        .map((group) => (
          <Stack key={group.title} gap="control" render={<section aria-label={group.title} />}>
            <Heading level={2} size="base">
              {group.title}
            </Heading>
            {group.loans.map((loan) => (
              <LoanItem key={loan.id} loan={loan} />
            ))}
          </Stack>
        ))}
    </Stack>
  );
}
