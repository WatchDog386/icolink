import { useState, type ReactNode } from "react";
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
  type?: "text" | "email" | "number" | "date" | "password" | "textarea" | "image";
  options?: { value: string; label: string }[];
  required?: boolean;
  hint?: string;
  /** Visible lines for a textarea. */
  rows?: number;
}

export const fieldCls =
  "mt-[6px] w-full rounded-[4px] border border-[#dedede] bg-white px-[12px] text-[14px] text-dash-text outline-none transition-colors placeholder:text-dash-faint focus:border-dash-blue";

/** The modal's two buttons, spread apart as Paystack does: Cancel … Confirm. */
export function DialogActions({
  onCancel,
  onConfirm,
  confirmLabel,
  disabled,
  danger,
}: {
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel: ReactNode;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 pt-[6px]">
      <button
        type="button"
        onClick={onCancel}
        className="h-[40px] rounded-[4px] border border-dash-line bg-[#f7f7f7] px-[20px] text-[14px] font-medium text-dash-text transition-colors hover:bg-[#efefef]"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={disabled}
        className={
          (danger
            ? "bg-dash-red hover:bg-[#e04545]"
            : "bg-dash-action hover:bg-dash-action-hover") +
          " h-[40px] rounded-[4px] px-[20px] text-[14px] font-medium text-white transition-colors disabled:opacity-50"
        }
      >
        {confirmLabel}
      </button>
    </div>
  );
}

/** Class names that make the shadcn dialog read like a Paystack modal. */
export const modalCls = "gap-[20px] rounded-[6px] border-dash-line p-[30px] sm:max-w-[480px]";
export const modalTitleCls = "text-center text-[20px] font-normal text-dash-text";
export const modalDescCls = "text-center text-[14px] leading-[20px] text-dash-muted";

/**
 * Shared create/edit dialog used by every dashboard "New …" button.
 * For edits, pass `initialValues` and a `key` that changes per record so the
 * form remounts with that record's values.
 */
export function NewItemDialog({
  open,
  onOpenChange,
  title,
  description,
  fields,
  submitLabel,
  onSubmit,
  initialValues,
  uploadImage,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string | undefined;
  fields: NewItemField[];
  submitLabel: string;
  /** Return false to keep the dialog open, e.g. after a validation toast. */
  onSubmit: (values: Record<string, string>) => void | boolean;
  initialValues?: Record<string, string>;
  /** Enables image uploads for fields with type "image". Returns a public URL. */
  uploadImage?: (file: File) => Promise<string>;
}) {
  const [values, setValues] = useState<Record<string, string>>(initialValues ?? {});
  const [uploading, setUploading] = useState<string | null>(null);

  const set = (id: string, v: string) => setValues((prev) => ({ ...prev, [id]: v }));

  const close = () => {
    setValues(initialValues ?? {});
    onOpenChange(false);
  };

  const submit = () => {
    const missing = fields.find((f) => f.required !== false && !values[f.id]?.trim());
    if (missing) {
      toast.error(`${missing.label} is required`);
      return;
    }
    if (onSubmit(values) === false) return;
    setValues(initialValues ?? {});
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? onOpenChange(true) : close())}>
      <DialogContent className={modalCls}>
        <DialogHeader>
          <DialogTitle className={modalTitleCls}>{title}</DialogTitle>
          {description ? (
            <DialogDescription className={modalDescCls}>{description}</DialogDescription>
          ) : (
            <DialogDescription className="sr-only">{title}</DialogDescription>
          )}
        </DialogHeader>
        <form
          className="grid gap-[18px]"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {fields.map((f) => (
            <label key={f.id} className="block">
              <span className="text-[14px] text-dash-muted">
                {f.label}
                {f.required !== false ? <span className="text-dash-red">*</span> : null}
              </span>
              {f.options ? (
                <select
                  value={values[f.id] ?? ""}
                  onChange={(e) => set(f.id, e.target.value)}
                  className={`${fieldCls} h-[40px]`}
                >
                  <option value="">{f.placeholder ?? "Select…"}</option>
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : f.type === "textarea" ? (
                <textarea
                  value={values[f.id] ?? ""}
                  onChange={(e) => set(f.id, e.target.value)}
                  placeholder={f.placeholder}
                  rows={f.rows ?? 3}
                  className={`${fieldCls} py-[10px] leading-[20px]`}
                />
              ) : f.type === "image" ? (
                <div>
                  <input
                    type="text"
                    value={values[f.id] ?? ""}
                    onChange={(e) => set(f.id, e.target.value)}
                    placeholder={f.placeholder}
                    className={`${fieldCls} h-[40px]`}
                  />
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploading === f.id}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      const input = e.currentTarget;
                      if (!file) return;
                      if (!uploadImage) {
                        toast.error("Image uploads are not available.");
                        return;
                      }
                      setUploading(f.id);
                      void uploadImage(file)
                        .then((url) => {
                          set(f.id, url);
                          toast.success("Image uploaded.");
                        })
                        .catch((err: unknown) => {
                          toast.error(
                            err instanceof Error ? err.message : "Could not upload image.",
                          );
                        })
                        .finally(() => {
                          setUploading(null);
                          input.value = "";
                        });
                    }}
                    className="mt-[8px] block w-full text-[13px] text-dash-muted file:mr-[10px] file:rounded-[4px] file:border-0 file:bg-[#f1f1f1] file:px-[12px] file:py-[7px] file:text-[13px] file:font-medium file:text-dash-text"
                  />
                  {uploading === f.id ? (
                    <span className="mt-[6px] block text-[12px] text-dash-muted">Uploading…</span>
                  ) : null}
                  {values[f.id] ? (
                    <img
                      src={values[f.id]}
                      alt=""
                      className="mt-[8px] h-[96px] w-full rounded-[4px] border border-dash-line object-cover"
                    />
                  ) : null}
                </div>
              ) : (
                <input
                  type={f.type ?? "text"}
                  value={values[f.id] ?? ""}
                  onChange={(e) => set(f.id, e.target.value)}
                  placeholder={f.placeholder}
                  className={`${fieldCls} h-[40px]`}
                />
              )}
              {f.hint ? (
                <span className="mt-[6px] block text-[12px] text-dash-muted">{f.hint}</span>
              ) : null}
            </label>
          ))}
          <DialogActions onCancel={close} onConfirm={submit} confirmLabel={submitLabel} />
        </form>
      </DialogContent>
    </Dialog>
  );
}
