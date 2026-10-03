import { FileText, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/app/Button";
import { toast } from "@/lib/actions";
import { ApiError } from "@/lib/api";
import {
  complianceApi,
  documentSlots,
  DOCUMENTS,
  fieldErrors,
  fileSize,
  MAX_UPLOAD_BYTES,
  UPLOAD_ACCEPT,
  type Answers,
  type ComplianceDocument,
  type ComplianceProfile,
} from "@/lib/compliance";
import { cn } from "@/lib/utils";

function errorMessage(err: unknown, fallback: string) {
  const first = Object.values(fieldErrors(err))[0];
  return first ?? (err instanceof ApiError ? err.message : fallback);
}

/** Viewing opens the file with the owner's token; there is no public link. */
export function viewDocument(doc: ComplianceDocument) {
  complianceApi
    .openDocument(doc.id)
    .catch((err: unknown) => toast.error(errorMessage(err, "Couldn't open that file.")));
}

/**
 * One uploadable document: what it is, and either the file on record (view,
 * replace, remove) or an upload button. Files go up the moment they're
 * picked, and a new file replaces the old one.
 *
 * `bare` drops the slot's own box, for slots that already sit in a card.
 */
export function DocumentSlot({
  label,
  description,
  required,
  document,
  disabled,
  showError,
  bare = false,
  onUpload,
  onRemove,
}: {
  label: string;
  description: string;
  required: boolean;
  document: ComplianceDocument | null;
  disabled: boolean;
  showError: boolean;
  bare?: boolean;
  onUpload: (file: File) => Promise<void>;
  onRemove: (doc: ComplianceDocument) => Promise<void>;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const missing = showError && required && !document;

  const pick = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("Files can be up to 5 MB.");
      return;
    }
    setBusy("upload");
    try {
      await onUpload(file);
    } finally {
      setBusy(null);
      if (input.current) input.current.value = "";
    }
  };

  const remove = async (doc: ComplianceDocument) => {
    setBusy("remove");
    try {
      await onRemove(doc);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div
      className={cn(
        !bare && "rounded-[4px] border px-[16px] py-[14px]",
        !bare && (missing ? "border-dash-red" : "border-[#e3e3e3]"),
      )}
    >
      <p className="text-[15px] text-dash-text">
        {label}
        {required ? <span className="text-dash-red">*</span> : null}
      </p>
      <p className="mt-[2px] text-[13px] leading-[19px] text-dash-muted">{description}</p>

      <input
        ref={input}
        type="file"
        accept={UPLOAD_ACCEPT}
        className="hidden"
        onChange={(e) => void pick(e.target.files?.[0])}
      />

      {document ? (
        <div className="mt-[12px] flex flex-wrap items-center gap-[10px] rounded-[4px] bg-[#f7f7f7] px-[12px] py-[9px]">
          <FileText size={18} strokeWidth={1.6} className="shrink-0 text-dash-blue" aria-hidden />
          <button
            type="button"
            onClick={() => viewDocument(document)}
            className="min-w-0 flex-1 truncate text-left text-[14px] text-dash-blue hover:underline"
            title={`Open ${document.name}`}
          >
            {document.name}
          </button>
          <span className="text-[13px] text-dash-muted">{fileSize(document.size)}</span>
          {!disabled ? (
            <span className="flex gap-[12px] text-[13px]">
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => input.current?.click()}
                className="text-dash-blue hover:underline disabled:opacity-50"
              >
                {busy === "upload" ? "Uploading…" : "Replace"}
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void remove(document)}
                className="text-dash-red hover:underline disabled:opacity-50"
              >
                {busy === "remove" ? "Removing…" : "Remove"}
              </button>
            </span>
          ) : null}
        </div>
      ) : (
        <div className="mt-[12px] flex flex-wrap items-center gap-[12px]">
          <Button
            variant="outline"
            size="sm"
            icon={Upload}
            disabled={disabled || busy !== null}
            onClick={() => input.current?.click()}
          >
            {busy === "upload" ? "Uploading…" : "Upload file"}
          </Button>
          <span className="text-[13px] text-dash-muted">PDF, JPG or PNG, up to 5 MB</span>
        </div>
      )}
      {missing ? <p className="mt-[8px] text-[13px] text-dash-red">Upload this document</p> : null}
    </div>
  );
}

/** Uploads and removals, each answering with the whole application. */
export function useDocumentActions(onChange: (profile: ComplianceProfile) => void) {
  return {
    upload: async (type: string, file: File, personId?: number) => {
      try {
        const res = await complianceApi.upload(type, file, personId);
        onChange(res.data);
        toast.success(`${DOCUMENTS[type]?.label ?? "Document"} uploaded`);
      } catch (err) {
        toast.error(errorMessage(err, "Couldn't upload that file. Try again."));
      }
    },
    remove: async (doc: ComplianceDocument) => {
      try {
        const res = await complianceApi.removeDocument(doc.id);
        onChange(res.data);
        toast.success(`${doc.label} removed`);
      } catch (err) {
        toast.error(errorMessage(err, "Couldn't remove that file. Try again."));
      }
    },
  };
}

/** The Documents step: what this registration type must upload, then extras. */
export function DocumentsStep({
  answers,
  profile,
  editable,
  showErrors,
  onChange,
}: {
  answers: Answers;
  profile: ComplianceProfile;
  editable: boolean;
  showErrors: boolean;
  onChange: (profile: ComplianceProfile) => void;
}) {
  const actions = useDocumentActions(onChange);
  const slots = documentSlots(answers);

  if (slots.length === 0) {
    return (
      <p className="text-[14px] leading-[21px] text-dash-muted">
        Choose how your business is registered on the Profile step, and we&apos;ll list the
        documents it needs.
      </p>
    );
  }

  const renderSlot = (slot: { type: string; required: boolean }) => (
    <DocumentSlot
      key={slot.type}
      label={DOCUMENTS[slot.type]?.label ?? slot.type}
      description={DOCUMENTS[slot.type]?.description ?? ""}
      required={slot.required}
      document={profile.documents.find((d) => d.type === slot.type) ?? null}
      disabled={!editable}
      showError={showErrors}
      onUpload={(file) => actions.upload(slot.type, file)}
      onRemove={actions.remove}
    />
  );

  return (
    <div className="space-y-[14px]">
      <p className="text-[14px] leading-[21px] text-dash-text">
        Upload clear, complete copies. Names and numbers must match what you entered on the Profile
        step.
      </p>
      {slots.filter((s) => s.required).map(renderSlot)}
      <p className="pt-[8px] text-[13px] font-semibold uppercase tracking-[0.04em] text-dash-muted">
        If they apply to you
      </p>
      {slots.filter((s) => !s.required).map(renderSlot)}
    </div>
  );
}
