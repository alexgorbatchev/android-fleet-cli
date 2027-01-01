import type { ReactElement } from "react";
import { EmptyState } from "@alexgorbatchev/shadcn";
import type { ILoan, IPhone } from "../types";
import { LoanItem } from "./LoanItem";

interface ILoansPanelProps {
  loans: ILoan[];
  /** The phones in the fleet, which picture the loans that have one now. */
  phones?: IPhone[];
}

export function LoansPanel({ loans, phones = [] }: ILoansPanelProps): ReactElement {
  if (loans.length === 0) {
    return (
      <div className="rounded-md border border-border bg-bench py-10" data-testid="LoansPanel">
        <EmptyState title="No loans yet" description="When an agent borrows a phone, its loan shows up here." />
      </div>
    );
  }
  const groups = [
    { title: "Now", loans: loans.filter(({ state }) => state !== "ended") },
    { title: "Earlier", loans: loans.filter(({ state }) => state === "ended") },
  ];
  return (
    <div className="flex flex-col gap-8" data-testid="LoansPanel">
      {groups
        .filter((group) => group.loans.length > 0)
        .map((group) => (
          <section key={group.title} aria-label={group.title} className="flex flex-col gap-3">
            <h2 className="flex min-h-control items-center text-base font-semibold">{group.title}</h2>
            <div className="divide-y divide-border overflow-hidden rounded-md border border-border bg-card">
              {group.loans.map((loan) => (
                <LoanItem key={loan.id} loan={loan} phone={phones.find((phone) => phone.loan === loan.id)} />
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}
