import { useState, type ReactElement } from "react";
import { LogOutIcon, Trash2Icon, type LucideIcon } from "lucide-react";
import { Button, ConfirmationDialog, RelativeTime, Text } from "@alexgorbatchev/shadcn";
import { RequestError } from "../lib/RequestError";
import type { IAccess } from "../types";
import { useFleetActions } from "../hooks/useFleetActions";

interface IAccessItemProps {
  access: IAccess;
  icon: LucideIcon;
  description: string;
  problem?: string;
  /** Left out when it is in use right now; 0 when it never was. */
  usedAt?: number;
}

export function AccessItem({ access, icon: Icon, description, problem, usedAt }: IAccessItemProps): ReactElement {
  const { change } = useFleetActions();
  const [isRemoving, setIsRemoving] = useState(false);
  const ActionIcon = access.key ? Trash2Icon : LogOutIcon;
  const action = access.key ? "Cancel key" : "Remove access";
  return (
    <div className="flex flex-wrap items-start gap-3 px-3 py-3 sm:px-4" data-testid="AccessItem">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-secondary text-muted-foreground">
        <Icon aria-hidden="true" size={16} />
      </span>
      <div className="min-w-[11rem] flex-1">
        <Text weight="medium">{access.name}</Text>
        <Text size="sm" tone="muted">
          {description}
          {usedAt !== undefined && (
            <>
              {usedAt > 0 ? ". Last used " : ". Never used"}
              {usedAt > 0 && <RelativeTime value={usedAt} />}
            </>
          )}
        </Text>
        {problem && (
          <Text size="sm" tone="warning">
            {problem}
          </Text>
        )}
      </div>
      <div className="ms-12 sm:ms-0 sm:self-center">
        {" "}
        <Button
          variant="outline"
          size="sm"
          aria-label={`${action}: ${access.name}`}
          onClick={() => setIsRemoving(true)}
        >
          <ActionIcon aria-hidden="true" data-icon="inline-start" />
          {action}
        </Button>
      </div>
      <ConfirmationDialog
        open={isRemoving}
        onOpenChange={setIsRemoving}
        title={access.key ? `Cancel the key ${access.name}?` : `Remove the access of ${access.name}?`}
        description={
          access.host
            ? "Its phones go away until it signs in again and you approve it."
            : "Its loans end, and it needs your approval to borrow again."
        }
        confirmLabel={action}
        confirmIcon={<ActionIcon aria-hidden="true" data-icon="inline-start" />}
        onConfirm={() => change((api) => api.removeAccess(access.id))}
        renderError={RequestError.messageOf}
      />
    </div>
  );
}
