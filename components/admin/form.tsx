"use client";
import {
  useId,
  useState,
  useTransition,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import SafeImage from "@/components/SafeImage";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Result = { success: boolean; error?: string };

/** Runs a server action and reports it. The action's revalidatePath refreshes the page data. */
export async function run(action: Promise<Result>, done: string) {
  const result = await action.catch(
    (): Result => ({ success: false, error: "Connection problem. Try again." })
  );
  if (result.success) toast.success(done);
  else toast.error(result.error ?? "Something went wrong. Try again.");
  return result.success;
}

/** Form field readers: empty optional fields are saved as null. */
export const text = (data: FormData, name: string) =>
  String(data.get(name) ?? "").trim();
export const optional = (data: FormData, name: string) =>
  text(data, name) || null;
export const number = (data: FormData, name: string) =>
  text(data, name) === "" ? null : Number(text(data, name));

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Mount it to open it. Fields are uncontrolled: give them a defaultValue. */
export function FormDialog({
  title,
  onClose,
  onSave,
  children,
}: {
  title: string;
  onClose: () => void;
  /** Resolves to true when saved */
  onSave: (data: FormData) => Promise<boolean>;
  children: ReactNode;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(async () => {
              if (await onSave(data)) onClose();
            });
          }}
        >
          {children}
          <DialogFooter className="mt-2 sm:col-span-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" className="max-sm:h-11">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending} className="max-sm:h-11">
              {pending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const FieldShell = ({
  id,
  label,
  required,
  wide,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  wide?: boolean;
  children: ReactNode;
}) => (
  <div className={cn("min-w-0 space-y-2", wide && "sm:col-span-2")}>
    <Label htmlFor={id}>
      {label}
      {!required && (
        <span className="font-normal text-muted-foreground">optional</span>
      )}
    </Label>
    {children}
  </div>
);

type FieldProps = { label: string; name: string; wide?: boolean };

export function Field({
  label,
  wide,
  ...props
}: FieldProps & ComponentProps<typeof Input>) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} required={props.required} wide={wide}>
      <Input id={id} {...props} />
    </FieldShell>
  );
}

export function TextareaField({
  label,
  wide,
  ...props
}: FieldProps & ComponentProps<typeof Textarea>) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} required={props.required} wide={wide}>
      <Textarea id={id} {...props} />
    </FieldShell>
  );
}

export function SelectField({
  label,
  wide,
  options,
  placeholder,
  ...props
}: FieldProps & {
  options: { id: string; label: string }[];
  placeholder: string;
} & ComponentProps<typeof Select>) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} required={props.required} wide={wide}>
      <Select id={id} {...props}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </Select>
    </FieldShell>
  );
}

export function ImageField({
  defaultValue = "",
  ...props
}: FieldProps & { defaultValue?: string; required?: boolean }) {
  const [src, setSrc] = useState(defaultValue);
  return (
    <div className="flex items-end gap-3 sm:col-span-2">
      <div className="min-w-0 flex-1">
        <Field
          {...props}
          inputMode="url"
          defaultValue={defaultValue}
          onChange={(e) => setSrc(e.target.value)}
          placeholder="https://example.com/photo.jpg"
        />
      </div>
      <span className="relative size-16 shrink-0 overflow-hidden rounded-md border bg-muted">
        <SafeImage
          src={src}
          alt="Preview"
          fill
          sizes="128px"
          className="object-cover"
        />
      </span>
    </div>
  );
}

export function RowActions({
  name,
  onEdit,
  onDelete,
  blocked,
}: {
  name: string;
  onEdit?: () => void;
  onDelete: () => Promise<unknown>;
  /** Why it can't be deleted, if it can't */
  blocked?: string | false;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <>
      {onEdit && (
        <Button
          variant="ghost"
          size="icon"
          className="max-md:size-11"
          onClick={onEdit}
          aria-label={`Edit ${name}`}
        >
          <Pencil />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="text-destructive hover:text-destructive max-md:size-11"
        disabled={pending || !!blocked}
        title={blocked || undefined}
        aria-label={`Delete ${name}`}
        onClick={() => {
          if (!confirm(`Delete ${name}? This can't be undone.`)) return;
          startTransition(async () => void (await onDelete()));
        }}
      >
        <Trash2 />
      </Button>
    </>
  );
}
