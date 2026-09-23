import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, ChevronDown, ClipboardList } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/app/Button";
import { Page } from "@/components/app/PageHeader";
import { complianceSteps, initialComplianceProfile, type ComplianceStep } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

const STEP_IDS = complianceSteps.map((s) => s.id);

export const Route = createFileRoute("/dashboard/compliance")({
  validateSearch: (search: Record<string, unknown>): { step?: string } =>
    typeof search["step"] === "string" &&
    STEP_IDS.includes(search["step"]) &&
    search["step"] !== STEP_IDS[0]
      ? { step: search["step"] }
      : {},
  head: () => ({
    meta: [
      { title: "Compliance — TrioPay" },
      {
        name: "description",
        content: "Tell us about your business so we can activate live payments and payouts.",
      },
      { property: "og:title", content: "Compliance — TrioPay" },
      {
        property: "og:description",
        content: "Business profile, contacts, owners and payout account for activation.",
      },
    ],
  }),
  component: Compliance,
});

type Answers = Record<string, string>;

/** Fields that get a "Help" link beside their label, as on Paystack. */
const HELP: Record<string, string> = {
  industry: "Pick the industry most of your revenue comes from.",
  category: "Be as specific as you can — it decides which payment methods we can enable.",
  businessType: "Registered businesses need a CR12 or business registration certificate.",
};

const COUNTRIES = [
  { value: "KE", label: "Kenya" },
  { value: "UG", label: "Uganda" },
  { value: "TZ", label: "Tanzania" },
];

function stepComplete(step: ComplianceStep, answers: Answers) {
  return step.fields.every((f) => !f.required || Boolean(answers[f.id]?.trim()));
}

const inputCls =
  "h-[40px] w-full rounded-[4px] border border-[#dcdcdc] bg-white px-[12px] text-[15px] text-dash-text outline-none transition-colors placeholder:text-dash-faint focus:border-dash-blue";

function Field({
  field,
  value,
  onChange,
  showError,
}: {
  field: ComplianceStep["fields"][number];
  value: string;
  onChange: (v: string) => void;
  showError: boolean;
}) {
  const id = `kyc-${field.id}`;
  const error = showError && field.required && !value.trim();
  return (
    <div>
      <div className="mb-[8px] flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-[15px] text-dash-muted">
          {field.label}
          {field.required ? <span className="text-dash-red">*</span> : null}
        </label>
        {HELP[field.id] ? (
          <button
            type="button"
            onClick={() => toast.info(HELP[field.id]!)}
            className="text-[15px] text-dash-blue hover:underline"
          >
            Help
          </button>
        ) : null}
      </div>
      {field.type === "select" ? (
        <span className="relative block">
          <select
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={cn(inputCls, "appearance-none pr-[34px]", error && "border-dash-red")}
          >
            <option value="">{field.placeholder ?? ""}</option>
            {field.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <svg
            width="9"
            height="5"
            viewBox="0 0 9 5"
            aria-hidden
            className="pointer-events-none absolute right-[14px] top-1/2 -translate-y-1/2 fill-dash-muted"
          >
            <path d="M0 0h9L4.5 5z" />
          </svg>
        </span>
      ) : field.type === "textarea" ? (
        <textarea
          id={id}
          value={value}
          rows={5}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className={cn(inputCls, "h-auto py-[10px] leading-[22px]", error && "border-dash-red")}
        />
      ) : (
        <input
          id={id}
          type={field.type === "number" ? "number" : "text"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className={cn(inputCls, error && "border-dash-red")}
        />
      )}
      {field.id === "businessType" ? (
        <p className="mt-[10px] text-[14px] leading-[20px] text-dash-muted">
          Upload valid business registration documents and get access to full features.{" "}
          <button
            type="button"
            onClick={() => toast.info(HELP["businessType"]!)}
            className="text-dash-blue hover:underline"
          >
            Learn more.
          </button>
        </p>
      ) : null}
      {error ? <p className="mt-[6px] text-[13px] text-dash-red">This field is required</p> : null}
    </div>
  );
}

function Compliance() {
  const { step: stepParam } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [answers, setAnswers] = useState<Answers>(() => ({ ...initialComplianceProfile }));
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState(false);

  const index = Math.max(0, STEP_IDS.indexOf(stepParam ?? STEP_IDS[0]!));
  const step = complianceSteps[index]!;
  const done = complianceSteps.filter((s) => stepComplete(s, answers)).length;
  const allDone = done === complianceSteps.length;
  const isAgreement = step.id === "agreement";

  const goTo = (i: number) => {
    setTouched(false);
    const id = STEP_IDS[i]!;
    void navigate({ search: i === 0 ? {} : { step: id } });
  };
  const set = (id: string, v: string) => setAnswers((a) => ({ ...a, [id]: v }));

  const saveStep = () => {
    if (!stepComplete(step, answers)) {
      setTouched(true);
      toast.error("Fill in the required fields to continue");
      return;
    }
    toast.success(`${step.label} saved`);
    if (index < complianceSteps.length - 1) goTo(index + 1);
  };

  const fields = step.fields.filter((f) => f.id !== "country");

  return (
    <Page
      title="Compliance"
      help="Complete every section so we can activate live payments and payouts for your business."
    >
      <div className="grid gap-[30px] lg:grid-cols-[220px_minmax(0,500px)_1fr] lg:gap-[40px] lg:pt-[20px]">
        {/* Stepper */}
        <nav aria-label="Compliance sections" className="lg:pt-[30px]">
          <span className="grid size-[56px] place-items-center rounded-[4px] border border-dash-line bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
            <ClipboardList size={28} strokeWidth={1.5} className="text-[#4aa3df]" aria-hidden />
          </span>
          <ol className="mt-[34px]">
            {complianceSteps.map((s, i) => {
              const complete = stepComplete(s, answers);
              const active = i === index;
              return (
                <li key={s.id} className="relative pb-[16px] last:pb-0">
                  {i < complianceSteps.length - 1 ? (
                    <span
                      aria-hidden
                      className="absolute left-[7px] top-[20px] h-[calc(100%-18px)] border-l border-dashed border-[#cfcfcf]"
                    />
                  ) : null}
                  <button
                    onClick={() => goTo(i)}
                    aria-current={active ? "step" : undefined}
                    className="flex items-center gap-[14px] text-left"
                  >
                    <span
                      className={cn(
                        "relative grid size-[16px] shrink-0 place-items-center rounded-full border-2 bg-white",
                        complete && !active
                          ? "border-dash-green bg-dash-green text-white"
                          : active
                            ? "border-dash-green"
                            : "border-[#d6d6d6]",
                      )}
                    >
                      {complete && !active ? <Check size={10} strokeWidth={4} /> : null}
                    </span>
                    <span
                      className={cn(
                        "text-[15px]",
                        active
                          ? "font-medium text-dash-text"
                          : "text-dash-muted hover:text-dash-text",
                      )}
                    >
                      {s.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Form card */}
        <section className="rounded-[4px] border border-dash-line bg-white shadow-[0_1px_2px_rgb(0_0_0/0.03)]">
          <div className="flex items-center justify-between py-[24px] pl-[28px]">
            <h2 className="text-[15px] font-semibold text-dash-text">{step.label}</h2>
            {step.id === "profile" ? (
              <span className="relative">
                <select
                  aria-label="Country"
                  value={answers["country"] ?? "KE"}
                  onChange={(e) => set("country", e.target.value)}
                  className="h-[34px] appearance-none rounded-l-full border border-r-0 border-dash-line bg-white pl-[18px] pr-[30px] text-[15px] text-dash-muted outline-none"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.value}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={13}
                  className="pointer-events-none absolute right-[12px] top-1/2 -translate-y-1/2 text-dash-muted"
                />
              </span>
            ) : (
              <span className="pr-[28px] text-[14px] text-dash-muted">{step.detail}</span>
            )}
          </div>

          <div className="space-y-[22px] px-[28px] pb-[30px]">
            {isAgreement ? (
              <>
                <p className="text-[14px] leading-[21px] text-dash-text">
                  Please read and accept each agreement. They form part of your merchant contract
                  with TrioPay.
                </p>
                {fields.map((f) => (
                  <label
                    key={f.id}
                    className="flex cursor-pointer items-start gap-[12px] text-[15px] text-dash-text"
                  >
                    <input
                      type="checkbox"
                      checked={answers[f.id] === "yes"}
                      onChange={(e) => set(f.id, e.target.checked ? "yes" : "")}
                      className="mt-[3px] size-[16px] accent-dash-green"
                    />
                    <span>
                      I accept the <span className="text-dash-blue">{f.label}</span>
                      {f.required ? <span className="text-dash-red">*</span> : null}
                    </span>
                  </label>
                ))}
              </>
            ) : (
              fields.map((f) => (
                <Field
                  key={f.id}
                  field={f}
                  value={answers[f.id] ?? ""}
                  onChange={(v) => set(f.id, v)}
                  showError={touched}
                />
              ))
            )}

            <div className="flex gap-[10px] pt-[6px]">
              {index > 0 ? (
                <Button variant="secondary" size="lg" onClick={() => goTo(index - 1)}>
                  Back
                </Button>
              ) : null}
              <Button size="lg" className="flex-1" onClick={saveStep}>
                {index === complianceSteps.length - 1 ? "Save" : "Save and continue"}
              </Button>
            </div>
          </div>
        </section>

        {/* Progress / activation */}
        <aside className="lg:pt-[50px]">
          {allDone ? (
            <div className="lg:text-center">
              <Button
                size="lg"
                disabled={submitted}
                onClick={() => {
                  setSubmitted(true);
                  toast.success(
                    "Activation request sent — we'll review your business within 2 business days",
                  );
                }}
              >
                {submitted ? "Awaiting review" : "Activate Business"}
              </Button>
              <p className="mt-[10px] text-[14px] text-dash-muted">
                {submitted
                  ? "We'll email you once we've reviewed your details"
                  : "All sections complete"}
              </p>
            </div>
          ) : (
            <div className="w-[160px] lg:mx-auto">
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={complianceSteps.length}
                aria-valuenow={done}
                aria-label="Compliance progress"
                className="h-[9px] overflow-hidden rounded-full bg-[#e6e6e6]"
              >
                <div
                  className="h-full rounded-full bg-dash-green transition-all"
                  style={{ width: `${(done / complianceSteps.length) * 100}%` }}
                />
              </div>
              <p className="mt-[10px] text-center text-[15px] text-dash-muted">
                {done} of {complianceSteps.length} complete
              </p>
            </div>
          )}
        </aside>
      </div>
    </Page>
  );
}
