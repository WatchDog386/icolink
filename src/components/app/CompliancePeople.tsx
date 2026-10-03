import { Plus, UserRound } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/app/Button";
import { ComplianceField } from "@/components/app/ComplianceField";
import { DocumentSlot, useDocumentActions } from "@/components/app/ComplianceDocuments";
import { toast } from "@/lib/actions";
import { ApiError } from "@/lib/api";
import {
  answered,
  complianceApi,
  fieldErrors,
  ID_DOCUMENT_TYPES,
  ID_TYPES,
  idHasBack,
  labelOf,
  OWNING_ROLES,
  peopleConfig,
  personAnswers,
  personFields,
  personPayload,
  ROLE_LABEL,
  type Answers,
  type ComplianceProfile,
  type CompliancePerson,
  type PeopleConfig,
} from "@/lib/compliance";
import { cn } from "@/lib/utils";

/**
 * The Owners step: everyone who owns or controls the business. Each person
 * is saved on their own, then both sides of their ID (a passport's photo
 * page) are uploaded on their card.
 */
export function PeopleStep({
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
  const cfg = peopleConfig(answers);
  const people = profile.people;
  // ID copies are optional for now; the API says when they become required.
  const idRequired = profile.id_copies_required === true;
  // Nobody yet: open the form straight away.
  const [editing, setEditing] = useState<number | "new" | null>(
    editable && people.length === 0 ? "new" : null,
  );
  const canAdd = editable && editing === null && !(cfg.single && people.length >= 1);
  const tooMany = cfg.single && people.length > 1;

  return (
    <div className="space-y-[16px]">
      <p className="text-[14px] leading-[21px] text-dash-text">{cfg.intro}</p>

      {(showErrors && !cfg.sufficient(people)) || tooMany ? (
        <p className="rounded-[4px] border border-[#f5c2c2] bg-[#fff4f4] px-[14px] py-[10px] text-[14px] text-[#b42318]">
          {tooMany ? `This business type has one owner. Remove the others to continue.` : cfg.rule}
        </p>
      ) : null}

      {people.map((person) =>
        editing === person.id ? (
          <PersonForm
            key={person.id}
            cfg={cfg}
            person={person}
            idRequired={idRequired}
            onSaved={(next) => {
              onChange(next);
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <PersonCard
            key={person.id}
            cfg={cfg}
            person={person}
            idRequired={idRequired}
            editable={editable && editing === null}
            showErrors={showErrors}
            onEdit={() => setEditing(person.id)}
            onChange={onChange}
          />
        ),
      )}

      {editing === "new" ? (
        <PersonForm
          cfg={cfg}
          person={null}
          idRequired={idRequired}
          onSaved={(next) => {
            onChange(next);
            setEditing(null);
          }}
          {...(people.length > 0 ? { onCancel: () => setEditing(null) } : {})}
        />
      ) : null}

      {canAdd ? (
        <Button variant="outline" icon={Plus} onClick={() => setEditing("new")}>
          {people.length === 0 ? `Add ${cfg.noun}` : `Add another ${cfg.noun}`}
        </Button>
      ) : null}
    </div>
  );
}

function PersonCard({
  cfg,
  person,
  idRequired,
  editable,
  showErrors,
  onEdit,
  onChange,
}: {
  cfg: PeopleConfig;
  person: CompliancePerson;
  idRequired: boolean;
  editable: boolean;
  showErrors: boolean;
  onEdit: () => void;
  onChange: (profile: ComplianceProfile) => void;
}) {
  const [removing, setRemoving] = useState(false);
  const documents = useDocumentActions(onChange);
  const name = `${person.first_name} ${person.last_name}`.trim();
  const detailsMissing = person.missing.filter((m) => !ID_DOCUMENT_TYPES.includes(m));
  const complete = person.missing.length === 0;
  const hasBack = idHasBack(person.id_type);
  const idName = labelOf(ID_TYPES, person.id_type) ?? "ID";

  const remove = async () => {
    if (!window.confirm(`Remove ${name} and their ID from this application?`)) return;
    setRemoving(true);
    try {
      const res = await complianceApi.removePerson(person.id);
      onChange(res.data);
      toast.success(`${name} removed`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Couldn't remove them. Try again.");
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="rounded-[4px] border border-[#e3e3e3]">
      <div className="flex items-start gap-[12px] px-[16px] py-[14px]">
        <span className="grid size-[36px] shrink-0 place-items-center rounded-full bg-[#eef5fb] text-dash-blue">
          <UserRound size={18} strokeWidth={1.7} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-[8px] text-[15px] font-medium text-dash-text">
            {name}
            <span
              className={cn(
                "rounded-full px-[8px] py-[1px] text-[12px] font-medium",
                complete ? "bg-dash-green-soft text-dash-green" : "bg-[#fff6e6] text-[#b7791f]",
              )}
            >
              {complete ? "Complete" : "Incomplete"}
            </span>
          </p>
          <p className="mt-[2px] text-[13px] text-dash-muted">
            {[
              cfg.roles.length > 1 ? ROLE_LABEL(person.role) : null,
              OWNING_ROLES.includes(person.role) && person.ownership_percent !== null
                ? `${person.ownership_percent}% ownership`
                : null,
              person.id_type
                ? `${labelOf(ID_TYPES, person.id_type)} ${person.id_number ?? ""}`.trim()
                : null,
              person.is_pep ? "Politically exposed" : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {detailsMissing.length > 0 ? (
            <p className="mt-[4px] text-[13px] text-dash-red">
              Some details are missing. Edit to complete them.
            </p>
          ) : null}
        </div>
        {editable ? (
          <div className="flex shrink-0 gap-[12px] text-[14px]">
            <button type="button" onClick={onEdit} className="text-dash-blue hover:underline">
              Edit
            </button>
            <button
              type="button"
              disabled={removing}
              onClick={() => void remove()}
              className="text-dash-red hover:underline disabled:opacity-50"
            >
              {removing ? "Removing…" : "Remove"}
            </button>
          </div>
        ) : null}
      </div>
      {/* A card has two sides to verify, each its own file; a passport has
          just its photo page. */}
      <div
        className={cn(
          "grid gap-[18px] border-t border-[#eeeeee] px-[16px] py-[14px]",
          hasBack && "sm:grid-cols-2",
        )}
      >
        <DocumentSlot
          bare
          label={
            hasBack
              ? `Front of ${person.first_name}'s ${idName.toLowerCase()}`
              : `${person.first_name}'s ${idName.toLowerCase()} photo page`
          }
          description={
            hasBack
              ? "A clear photo or screenshot of the side with their photo."
              : "A clear photo or screenshot of the page with their photo and details."
          }
          required={idRequired}
          document={person.id_document}
          disabled={!editable}
          showError={showErrors}
          onUpload={(file) => documents.upload("id_document", file, person.id)}
          onRemove={documents.remove}
        />
        {hasBack ? (
          <DocumentSlot
            bare
            label={`Back of ${person.first_name}'s ${idName.toLowerCase()}`}
            description="A clear photo or screenshot of the other side of the card."
            required={idRequired}
            document={person.id_document_back}
            disabled={!editable}
            showError={showErrors}
            onUpload={(file) => documents.upload("id_document_back", file, person.id)}
            onRemove={documents.remove}
          />
        ) : null}
      </div>
    </div>
  );
}

function PersonForm({
  cfg,
  person,
  idRequired,
  onSaved,
  onCancel,
}: {
  cfg: PeopleConfig;
  person: CompliancePerson | null;
  idRequired: boolean;
  onSaved: (profile: ComplianceProfile) => void;
  onCancel?: () => void;
}) {
  const [values, setValues] = useState<Answers>(() => personAnswers(cfg, person));
  const [touched, setTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const fields = personFields(cfg).filter((f) => !f.when || f.when(values));

  const save = async () => {
    if (fields.some((f) => f.required && !answered(f, values))) {
      setTouched(true);
      toast.error("Fill in the required fields to save");
      return;
    }
    setSaving(true);
    setErrors({});
    try {
      const body = personPayload(cfg, values);
      const res = person
        ? await complianceApi.updatePerson(person.id, body)
        : await complianceApi.addPerson(body);
      const copies = idHasBack(values["id_type"] ?? null)
        ? "both sides of their ID"
        : "their passport photo page";
      toast.success(
        idRequired
          ? `${values["first_name"]} saved. Now upload ${copies}.`
          : `${values["first_name"]} saved. You can also upload ${copies}.`,
      );
      onSaved(res.data);
    } catch (err) {
      const byField = fieldErrors(err);
      setErrors(byField);
      toast.error(
        Object.values(byField)[0] ??
          (err instanceof ApiError ? err.message : "Couldn't save. Try again."),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <p className="mb-[16px] text-[15px] font-medium text-dash-text">
        {person ? `Edit ${person.first_name}` : `New ${cfg.noun}`}
      </p>
      {/* A div, not a nested <form>: this sits inside the step's own form. */}
      <div
        className="grid grid-cols-1 gap-x-[16px] gap-y-[18px] sm:grid-cols-2"
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
            e.preventDefault();
            void save();
          }
        }}
      >
        {fields.map((f) => (
          <ComplianceField
            key={f.id}
            field={f}
            idPrefix={`person-${person?.id ?? "new"}`}
            value={values[f.id] ?? ""}
            answers={values}
            onChange={(v) => setValues((current) => ({ ...current, [f.id]: v }))}
            showError={touched}
            error={errors[f.id]}
            disabled={saving}
          />
        ))}
      </div>
      <div className="mt-[18px] flex gap-[10px]">
        <Button disabled={saving} onClick={() => void save()}>
          {saving ? "Saving…" : person ? "Save changes" : `Save ${cfg.noun}`}
        </Button>
        {onCancel ? (
          <Button variant="secondary" disabled={saving} onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </div>
  );
}
