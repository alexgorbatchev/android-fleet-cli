import { useState, type ReactElement } from "react";
import { ChevronRightIcon } from "lucide-react";
import { Button, RelativeTime, Stack, Text } from "@alexgorbatchev/shadcn";
import type { ILoanProps } from "../types";
import { LoanSheet } from "./LoanSheet";

/** Who has a phone and what for. Opens the loan. */
export function LoanLink({ loan }: ILoanProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Stack gap="none" align="start" data-testid="LoanLink">
      <Text size="sm">{loan.task || loan.owner}</Text>
      <Text size="sm" tone="muted">
        {loan.task && `${loan.owner}, `}
        {loan.state === "active" && loan.due_at > 0 ? (
          <>
            due back <RelativeTime value={loan.due_at} />
          </>
        ) : (
          loan.status.toLowerCase()
        )}
      </Text>
      <Button
        variant="link"
        size="inline"
        aria-label={`Show loan: ${loan.task || loan.owner}`}
        onClick={() => setIsOpen(true)}
      >
        Show loan
        <ChevronRightIcon aria-hidden="true" data-icon="inline-end" />
      </Button>
      <LoanSheet loan={loan} isOpen={isOpen} onOpenChange={setIsOpen} />
    </Stack>
  );
}
