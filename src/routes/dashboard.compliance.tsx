import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { Check, CircleAlert, ClipboardList, Clock, ShieldCheck } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/app/Button";
import { ComplianceField } from "@/components/app/ComplianceField";
import { DocumentsStep } from "@/components/app/ComplianceDocuments";
import { PeopleStep } from "@/components/app/CompliancePeople";
import { EmptyState, Page } from "@/components/app/PageHeader";
import { toast } from "@/lib/actions";
import { ApiError } from "@/lib/api";
import { isApprovedMerchant, isBusinessAdmin, useAuth } from "@/lib/auth";
import {
  complianceApi,
  fieldErrors,
  STEP_IDS,
  stepComplete,
  stepForMissing,
  stepLabel,
  stepPayload,
  toAnswers,
  visibleFields,
  visibleSteps,
  type Answers,
  type ComplianceProfile,
} from "@/lib/compliance";
import { longDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/compliance")({
  validateSearch: (search: Record<string, unknown>): { step?: string } =>
    typeof search["step"] === "string" &&
    (STEP_IDS as string[]).includes(search["step"]) &&
    search["step"] !== STEP_IDS[0]
      ? { step: search["step"] }
      : {},
  head: () => ({
    meta: [
      { title: "Compliance — ICOLINK" },
      {
        name: "description",
        content: "Tell us about your business so we can activate live bill payments.",
      },
      { property: "og:title", content: "Compliance — ICOLINK" },
      {
        property: "og:description",
        content:
          "Business profile, contacts, owners, registration documents and service details for activation.",
      },
    ],
  }),
  component: Compliance,
});

/**
 * Only the owner of a business that isn't approved yet sees compliance. Team
 * members, and owners once approved, go back to the dashboard; it returns
 * when the owner adds another business.
 */
function Compliance() {
  const { user } = useAuth();
  if (!isBusinessAdmin(user) || isApprovedMerchant(user)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <ComplianceForm />;
}

const COMPLIANCE_KEY = ["compliance"] as const;

function errorMessage(err: unknown, fallback: string) {
  return Object.values(fieldErrors(err))[0] ?? (err instanceof ApiError ? err.message : fallback);
}

/** A coloured notice across the top of the form. */
function Notice({
  tone,
  icon: Icon,
  title,
  children,
}: {
  tone: "amber" | "red" | "green";
  icon: typeof Clock;
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex gap-[12px] rounded-[4px] border px-[18px] py-[14px] text-[14px] leading-[21px]",
        tone === "amber" && "border-[#f3d9a8] bg-[#fff8ec] text-[#8a5a00]",
        tone === "red" && "border-[#f5c2c2] bg-[#fff4f4] text-[#b42318]",
        tone === "green" && "border-[#bfe6cb] bg-dash-green-soft text-[#1d7a3d]",
      )}
    >
      <Icon size={18} strokeWidth={1.8} className="mt-[1px] shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">{title}</p>
        <div className="mt-[2px]">{children}</div>
      </div>
    </div>
  );
}

function ComplianceForm() {
  const { step: stepParam } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const queryClient = useQueryClient();
  const { refresh } = useAuth();
  const query = useQuery({ queryKey: COMPLIANCE_KEY, queryFn: complianceApi.get });
  const profile = query.data?.data;

  const [answers, setAnswers] = useState<Answers | null>(null);
  const [touched, setTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fill the form once, from what the owner saved last time.
  useEffect(() => {
    if (profile && answers === null) setAnswers(toAnswers(profile));
  }, [profile, answers]);

  // Which steps show depends on the answers: only registered businesses
  // upload registration documents.
  const steps = visibleSteps(answers ?? {});
  const index = Math.max(
    0,
    steps.findIndex((s) => s.id === (stepParam ?? steps[0]?.id)),
  );
  const step = steps[index]!;

  const goTo = (i: number) => {
    setTouched(false);
    setErrors({});
    const id = steps[i]!.id;
    void navigate({ search: i === 0 ? {} : { step: id } });
  };

  if (query.isLoading || (profile && !answers)) {
    return (
      <Page title="Compliance">
        <p className="py-[60px] text-center text-[15px] text-dash-muted">
          Loading your application…
        </p>
      </Page>
    );
  }

  if (query.error || !profile || !answers) {
    return (
      <Page title="Compliance" surface="white">
        <EmptyState
          title="We couldn't load your application"
          description={errorMessage(query.error, "Check your connection and try again.")}
          action={<Button onClick={() => void query.refetch()}>Try again</Button>}
        />
      </Page>
    );
  }

  const editable = profile.editable;
  const done = steps.filter((s) => stepComplete(s, answers, profile)).length;
  const allDone = done === steps.length;
  const last = index === steps.length - 1;
  const label = stepLabel(step, answers);
  const set = (id: string, v: string) => {
    setAnswers((a) => ({ ...(a ?? {}), [id]: v }));
    setErrors(({ [id]: _, ...rest }) => rest);
  };
  const adopt = (next: ComplianceProfile) =>
    queryClient.setQueryData(COMPLIANCE_KEY, { data: next });

  const saveStep = async () => {
    if (!editable) {
      if (!last) goTo(index + 1);
      return;
    }
    if (!stepComplete(step, answers, profile)) {
      setTouched(true);
      toast.error(
        step.kind === "people"
          ? "Add everyone this step asks for to continue"
          : step.kind === "documents"
            ? "Upload the required documents to continue"
            : "Fill in the required fields to continue",
      );
      return;
    }
    // People and documents are saved as they're added.
    if (step.kind !== "fields") {
      if (!last) goTo(index + 1);
      return;
    }
    setSaving(true);
    try {
      const res = await complianceApi.update(stepPayload(step, answers));
      adopt(res.data);
      // The sidebar shows the business name from the session.
      if (step.fields.some((f) => f.id === "trading_name")) void refresh();
      toast.success(`${label} saved`);
      if (!last) goTo(index + 1);
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err, `Couldn't save ${label.toLowerCase()}. Try again.`));
    } finally {
      setSaving(false);
    }
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      // Save every section as it stands on screen, so nothing typed but not
      // yet saved is left behind, then submit.
      await complianceApi.update(
        Object.assign(
          {},
          ...steps.filter((s) => s.kind === "fields").map((s) => stepPayload(s, answers)),
        ),
      );
      const res = await complianceApi.submit();
      adopt(res.data);
      void refresh();
      toast.success("Submitted. We'll review your business within 2 business days.");
    } catch (err) {
      const missing =
        err instanceof ApiError ? ((err.body as { missing?: string[] } | null)?.missing ?? []) : [];
      const invalid = Object.keys(fieldErrors(err));
      const target = [...invalid, ...missing]
        .map((code) => stepForMissing(code, answers))
        .find((id) => id !== null);
      const first = steps.findIndex((s) => s.id === target);
      toast.error(errorMessage(err, "Couldn't submit your application. Try again."));
      if (first >= 0) {
        goTo(first);
        setTouched(true);
        setErrors(fieldErrors(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const submitted = profile.submitted_at ? longDateTime(profile.submitted_at) : null;

  return (
    <Page
      title="Compliance"
      help="Complete every section so we can activate bill payments and customer services for your business."
    >
      {profile.status === "in_review" ? (
        <Notice tone="amber" icon={Clock} title="Your application is being reviewed">
          {submitted ? `Submitted ${submitted}. ` : null}
          We&apos;ll email you within 2 business days. Your answers are locked until then.
        </Notice>
      ) : profile.status === "rejected" ? (
        <Notice tone="red" icon={CircleAlert} title="We couldn't approve your application yet">
          {profile.review_notes ?? "Please check your details."} Update the sections below and
          resubmit.
        </Notice>
      ) : profile.status === "approved" ? (
        <Notice tone="green" icon={ShieldCheck} title="Your business is approved and live">
          Contact support if any of these details change.{" "}
          <Link to="/dashboard" className="font-semibold underline">
            Go to your dashboard
          </Link>
        </Notice>
      ) : null}

      {/* The form takes the width: up to 880px beside the progress column from
          xl, and the whole of the page right of the stepper on lg, where the
          progress drops under it. */}
      <div className="grid gap-[30px] lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-[40px] lg:pt-[20px] xl:grid-cols-[220px_minmax(0,880px)_1fr]">
        {/* Stepper */}
        <nav aria-label="Compliance sections" className="lg:pt-[30px]">
          <span className="grid size-[56px] place-items-center rounded-[4px] border border-dash-line bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
            <ClipboardList size={28} strokeWidth={1.5} className="text-[#4aa3df]" aria-hidden />
          </span>
          <ol className="mt-[34px]">
            {steps.map((s, i) => {
              const complete = stepComplete(s, answers, profile);
              const active = i === index;
              return (
                <li key={s.id} className="relative pb-[16px] last:pb-0">
                  {i < steps.length - 1 ? (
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
                      {stepLabel(s, answers)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Form card */}
        <section className="rounded-[4px] border border-dash-line bg-white shadow-[0_1px_2px_rgb(0_0_0/0.03)]">
          <div className="flex items-center justify-between gap-3 py-[24px] pl-[28px] pr-[28px]">
            <h2 className="text-[15px] font-semibold text-dash-text">{label}</h2>
            <span className="text-[14px] text-dash-muted">{step.detail}</span>
          </div>

          <form
            className="px-[28px] pb-[30px]"
            onSubmit={(e) => {
              e.preventDefault();
              void saveStep();
            }}
          >
            {step.kind === "people" ? (
              <PeopleStep
                key={`${answers["business_type"]}-${answers["registration_type"]}`}
                answers={answers}
                profile={profile}
                editable={editable}
                showErrors={touched}
                onChange={adopt}
              />
            ) : step.kind === "documents" ? (
              <DocumentsStep
                answers={answers}
                profile={profile}
                editable={editable}
                showErrors={touched}
                onChange={adopt}
              />
            ) : (
              <div className="grid grid-cols-1 gap-x-[16px] gap-y-[22px] sm:grid-cols-2">
                {step.id === "agreement" ? (
                  <p className="text-[14px] leading-[21px] text-dash-text sm:col-span-2">
                    Please read and accept each agreement. They form part of your merchant contract
                    with ICOLINK, signed by the person named below on the business&apos;s behalf.
                  </p>
                ) : null}
                {visibleFields(step, answers).map((f) => (
                  <ComplianceField
                    key={f.id}
                    field={f}
                    value={answers[f.id] ?? ""}
                    answers={answers}
                    onChange={(v) => set(f.id, v)}
                    showError={touched}
                    error={errors[f.id]}
                    disabled={!editable || saving}
                  />
                ))}
              </div>
            )}

            <div className="flex gap-[10px] pt-[28px]">
              {index > 0 ? (
                <Button variant="secondary" size="lg" onClick={() => goTo(index - 1)}>
                  Back
                </Button>
              ) : null}
              {editable || !last ? (
                <Button type="submit" size="lg" className="flex-1" disabled={saving}>
                  {!editable
                    ? "Next"
                    : saving
                      ? "Saving…"
                      : step.kind !== "fields"
                        ? last
                          ? "Done"
                          : "Continue"
                        : last
                          ? "Save"
                          : "Save and continue"}
                </Button>
              ) : null}
            </div>
          </form>
        </section>

        {/* Progress / activation */}
        <aside className="lg:col-start-2 xl:col-start-auto xl:pt-[50px]">
          {profile.status === "in_review" || profile.status === "approved" ? (
            <div className="lg:text-center">
              <span
                className={cn(
                  "inline-flex h-[30px] items-center rounded-full px-[14px] text-[14px] font-medium",
                  profile.status === "approved"
                    ? "bg-dash-green-soft text-dash-green"
                    : "bg-[#fff6e6] text-[#b7791f]",
                )}
              >
                {profile.status === "approved" ? "Approved" : "Awaiting review"}
              </span>
              {submitted ? (
                <p className="mt-[10px] text-[14px] text-dash-muted">Submitted {submitted}</p>
              ) : null}
            </div>
          ) : allDone ? (
            <div className="lg:text-center">
              <Button size="lg" disabled={submitting} onClick={() => void submit()}>
                {submitting
                  ? "Submitting…"
                  : profile.status === "rejected"
                    ? "Resubmit for review"
                    : "Activate Business"}
              </Button>
              <p className="mt-[10px] text-[14px] text-dash-muted">
                All sections complete. Submit when you&apos;re ready.
              </p>
            </div>
          ) : (
            <div className="w-[160px] lg:mx-auto">
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={steps.length}
                aria-valuenow={done}
                aria-label="Compliance progress"
                className="h-[9px] overflow-hidden rounded-full bg-[#e6e6e6]"
              >
                <div
                  className="h-full rounded-full bg-dash-green transition-all"
                  style={{ width: `${(done / steps.length) * 100}%` }}
                />
              </div>
              <p className="mt-[10px] text-center text-[15px] text-dash-muted">
                {done} of {steps.length} complete
              </p>
            </div>
          )}
        </aside>
      </div>
    </Page>
  );
}
