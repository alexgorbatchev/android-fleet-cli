import { useState, type ReactElement } from "react";
import { LogOutIcon, Trash2Icon, type LucideIcon } from "lucide-react";
import {
  Button,
  ConfirmationDialog,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  RelativeTime,
  Text,
} from "@alexgorbatchev/shadcn";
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
    <Item variant="outline" size="sm" data-testid="AccessItem">
      <ItemMedia variant="icon">
        <Icon aria-hidden="true" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle wrap>{access.name}</ItemTitle>
        <ItemDescription wrap>
          {description}
          {usedAt !== undefined && (
            <>
              {usedAt > 0 ? ". Last used " : ". Never used"}
              {usedAt > 0 && <RelativeTime value={usedAt} />}
            </>
          )}
        </ItemDescription>
        {problem && (
          <Text size="sm" tone="warning">
            {problem}
          </Text>
        )}
      </ItemContent>
      <ItemActions>
        <Button
          variant="outline"
          size="sm"
          aria-label={`${action}: ${access.name}`}
          onClick={() => setIsRemoving(true)}
        >
          <ActionIcon aria-hidden="true" data-icon="inline-start" />
          {action}
        </Button>
      </ItemActions>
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
    </Item>
  );
}
