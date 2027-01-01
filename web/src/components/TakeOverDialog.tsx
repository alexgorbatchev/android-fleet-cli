import { useId, useState, type FormEvent, type ReactElement } from "react";
import { HandIcon } from "lucide-react";
import { Field, FieldDescription, FieldLabel, FormDialog, Input } from "@alexgorbatchev/shadcn";
import { RequestError } from "../lib/RequestError";
import type { IPhoneProps, IPhoneUse } from "../types";

interface ITakeOverDialogProps extends IPhoneProps {
  onTakeOver: (purpose: IPhoneUse) => Promise<void>;
  onClose: () => void;
}

/** Asks what the owner needs the phone for, and says whose loan that ends. */
export function TakeOverDialog({ phone, loan, onTakeOver, onClose }: ITakeOverDialogProps): ReactElement {
  const id = useId();
  const [task, setTask] = useState("");
  const [reference, setReference] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string>();
  const save = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setIsBusy(true);
    setError(undefined);
    try {
      await onTakeOver({ task: task.trim(), reference: reference.trim() });
      onClose();
    } catch (failure) {
      setError(RequestError.messageOf(failure));
      setIsBusy(false);
    }
  };
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title={loan ? `Take over ${phone.name}?` : `Use ${phone.name}`}
      description={
        loan
          ? `This ends ${loan.owner}’s loan${loan.task && ` “${loan.task}”`}. You get the phone as it is now.`
          : "Nobody can borrow it until you finish."
      }
      submitLabel={loan ? "Take over" : "Use this phone"}
      submitIcon={<HandIcon aria-hidden="true" data-icon="inline-start" />}
      submitVariant={loan ? "destructive" : "default"}
      submitDisabled={!task.trim()}
      isBusy={isBusy}
      error={error}
      onSubmit={(event) => void save(event)}
    >
      <div className="flex flex-col gap-4" data-testid="TakeOverDialog--body">
        <Field>
          <FieldLabel htmlFor={`${id}-task`}>Reason</FieldLabel>
          <Input
            id={`${id}-task`}
            value={task}
            onChange={(event) => setTask(event.target.value)}
            aria-describedby={`${id}-task-help`}
            autoComplete="off"
            maxLength={200}
            required
          />
          <FieldDescription id={`${id}-task-help`}>Shown with your name on the phone and its loan.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-reference`}>Work reference (optional)</FieldLabel>
          <Input
            id={`${id}-reference`}
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            aria-describedby={`${id}-reference-help`}
            autoComplete="off"
            spellCheck={false}
            maxLength={512}
          />
          <FieldDescription id={`${id}-reference-help`}>A thread or issue link, or a ticket number.</FieldDescription>
        </Field>
      </div>
    </FormDialog>
  );
}
