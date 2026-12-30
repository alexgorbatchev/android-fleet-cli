import { useId, useState, type FormEvent, type ReactElement } from "react";
import { Field, FieldDescription, FieldLabel, FormDialog, Input } from "@alexgorbatchev/shadcn";
import { RequestError } from "../lib/RequestError";

interface IPhoneNameDialogProps {
  title: string;
  initialName: string;
  submitLabel: string;
  onSave: (name: string) => Promise<void>;
  onClose: () => void;
}

/** Asks for the name borrowers use for a phone. */
export function PhoneNameDialog({
  title,
  initialName,
  submitLabel,
  onSave,
  onClose,
}: IPhoneNameDialogProps): ReactElement {
  const id = useId();
  const [name, setName] = useState(initialName);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string>();
  const save = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setIsBusy(true);
    try {
      await onSave(name.trim());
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
      title={title}
      submitLabel={submitLabel}
      submitDisabled={!name.trim()}
      isBusy={isBusy}
      error={error}
      onSubmit={(event) => void save(event)}
    >
      <Field data-testid="PhoneNameDialog--body">
        <FieldLabel htmlFor={id}>Name</FieldLabel>
        <Input
          id={id}
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-describedby={`${id}-help`}
          autoComplete="off"
          spellCheck={false}
        />
        <FieldDescription id={`${id}-help`}>Borrowers ask for the phone by this name.</FieldDescription>
      </Field>
    </FormDialog>
  );
}
