import { useId, useState, type FormEvent, type ReactElement } from "react";
import { CheckIcon } from "lucide-react";
import {
  CodeBlock,
  CopyButton,
  Field,
  FieldDescription,
  FieldLabel,
  FormDialog,
  Input,
  Stack,
} from "@alexgorbatchev/shadcn";
import { RequestError } from "../lib/RequestError";
import { useFleetActions } from "../hooks/useFleetActions";

interface IKeyDialogProps {
  onClose: () => void;
}

/** Makes a key for a sandbox that cannot wait for an approval, and shows it this one time. */
export function KeyDialog({ onClose }: IKeyDialogProps): ReactElement {
  const id = useId();
  const { api } = useFleetActions();
  const [name, setName] = useState("");
  const [token, setToken] = useState<string>();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string>();
  const make = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setIsBusy(true);
    setError(undefined);
    try {
      setToken(await api.makeKey(name.trim()));
    } catch (failure) {
      setError(RequestError.messageOf(failure));
    }
    setIsBusy(false);
  };
  if (token) {
    return (
      <FormDialog
        open
        onOpenChange={onClose}
        title={`The key ${name.trim()}`}
        description="Copy it now: it is not shown again. Give it to the sandbox as ANDROID_FLEET_TOKEN."
        cancelLabel="Done"
        cancelIcon={<CheckIcon aria-hidden="true" data-icon="inline-start" />}
      >
        <Stack gap="control" align="start" data-testid="KeyDialog--body">
          <CodeBlock aria-label="Access key">{token}</CodeBlock>
          <CopyButton value={token} label="Copy key" variant="outline" />
        </Stack>
      </FormDialog>
    );
  }
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title="Make an access key"
      description="For sandboxes that are thrown away. It works until you cancel it, only for phones that cannot reach your home network."
      submitLabel="Make key"
      submitDisabled={!name.trim()}
      isBusy={isBusy}
      error={error}
      onSubmit={(event) => void make(event)}
    >
      <Field data-testid="KeyDialog--body">
        <FieldLabel htmlFor={id}>Name</FieldLabel>
        <Input
          id={id}
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-describedby={`${id}-help`}
          autoComplete="off"
          spellCheck={false}
        />
        <FieldDescription id={`${id}-help`}>So you can tell its loans apart.</FieldDescription>
      </Field>
    </FormDialog>
  );
}
