import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/lib/actions";

export interface NewItemField {
  id: string;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "number";
  options?: { value: string; label: string }[];
  required?: boolean;
}

/** Shared create-dialog used by every dashboard "New …" button. */
export function NewItemDialog({
  open,
  onOpenChange,
  title,
  description,
  fields,
  submitLabel,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  fields: NewItemField[];
  submitLabel: string;
  onSubmit: (values: Record<string, string>) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});

  const set = (id: string, v: string) => setValues((prev) => ({ ...prev, [id]: v }));

  const submit = () => {
    const missing = fields.find((f) => f.required !== false && !values[f.id]?.trim());
    if (missing) {
      toast.error(`${missing.label} is required`);
      return;
    }
    onSubmit(values);
    setValues({});
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) setValues({});
        onOpenChange(o);
      }}
    >
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          {fields.map((f) => (
            <label key={f.id} className="block">
              <span className="text-xs font-medium text-gray-500">
                {f.label} {f.required !== false ? <span className="text-red-500">*</span> : null}
              </span>
              {f.options ? (
                <select
                  value={values[f.id] ?? ""}
                  onChange={(e) => set(f.id, e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[#00b87a]/40"
                >
                  <option value="">{f.placeholder ?? "Select…"}</option>
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={f.type ?? "text"}
                  value={values[f.id] ?? ""}
                  onChange={(e) => set(f.id, e.target.value)}
                  placeholder={f.placeholder}
                  className="mt-1.5 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[#00b87a]/40"
                />
              )}
            </label>
          ))}
        </div>
        <div className="flex justify-end gap-2">
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            className="rounded-lg bg-[#00b87a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#00a36d]"
          >
            {submitLabel}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
