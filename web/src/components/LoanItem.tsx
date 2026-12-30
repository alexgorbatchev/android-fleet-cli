import { useState, type ReactElement } from "react";
import { ChevronRightIcon } from "lucide-react";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle, RelativeTime } from "@alexgorbatchev/shadcn";
import type { ILoanProps } from "../types";
import { LoanSheet } from "./LoanSheet";
import { ToneLabel } from "./ToneLabel";

export function LoanItem({ loan }: ILoanProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const status = loan.place > 0 ? `${loan.status}, number ${loan.place} in line` : loan.status;
  return (
    <div data-testid="LoanItem">
      <Item variant="outline" size="sm" render={<button type="button" onClick={() => setIsOpen(true)} />}>
        <ItemContent>
          <ItemTitle wrap>{loan.task || loan.owner}</ItemTitle>
          <ToneLabel tone={loan.tone}>{status}</ToneLabel>
          <ItemDescription wrap>
            {loan.owner} · {loan.phone || `wants ${loan.wants}`} · {loan.ended_at > 0 ? "ended " : "asked "}
            <RelativeTime value={loan.ended_at || loan.created_at} />
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon aria-hidden="true" />
        </ItemActions>
      </Item>
      <LoanSheet loan={loan} isOpen={isOpen} onOpenChange={setIsOpen} />
    </div>
  );
}
