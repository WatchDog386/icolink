import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Building2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/app/Button";
import { ComplianceField, complianceInputCls } from "@/components/app/ComplianceField";
import { ScreenLoader } from "@/components/app/LoadingOverlay";
import { LogoMark } from "@/components/app/Logo";
import { toast } from "@/lib/actions";
import { ApiError, authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  complianceApi,
  complianceSteps,
  stepComplete,
  stepPayload,
  visibleFields,
  visibleSteps,
  type Answers,
} from "@/lib/compliance";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/businesses/new")({
  head: () => ({
    meta: [{ title: "Add a new business — TrioPay" }, { name: "robots", content: "noindex" }],
  }),
  component: NewBusinessPage,
});

/** The first compliance step is the business profile; the rest follow in the dashboard. */
const profileStep = complianceSteps[0]!;

/**
 * Adding a business is the start of its compliance application, not a popup:
 * the owner fills in the business profile here, the business is created and
 * the session moves to it, and the remaining steps continue on its
 * compliance page.
 */
function NewBusinessPage() {
  const { status } = useAuth();
  if (status === "loading") return <ScreenLoader />;
  if (status === "anonymous") return <Navigate to="/login" replace />;
  return <NewBusinessForm />;
}

function NewBusinessForm() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [answers, setAnswers] = useState<Answers>({ country: "KE" });
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (id: string, v: string) => setAnswers((a) => ({ ...a, [id]: v }));

  const create = async () => {
    if (!stepComplete(profileStep, answers) || !password) {
      setTouched(true);
      setError("Fill in the required fields, including your password.");
      return;
    }
    setBusy(true);
    setError(null);
    const tradingName = (answers["trading_name"] ?? "").trim();
    try {
      const res = await authApi.businesses.create({
        trading_name: tradingName,
        country: answers["country"] ?? "KE",
        password,
      });
      // From here on the session belongs to the new business.
      signIn(res.token, res.user);
      queryClient.clear();
      try {
        await complianceApi.update(stepPayload(profileStep, answers));
      } catch {
        toast.error("Your business was created, but its profile didn't save. Please check it.");
        void navigate({ to: "/dashboard/compliance" });
        return;
      }
      toast.success(`${tradingName} created. Next, add its contact details.`);
      void navigate({ to: "/dashboard/compliance", search: { step: "contact" } });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't create the business. Try again.");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-dash-canvas font-sans text-dash-text">
      <header className="flex h-[66px] items-center justify-between border-b border-dash-line bg-white px-[16px] sm:px-[30px]">
        <Link to="/" className="flex items-center gap-[8px]" aria-label="TrioPay home">
          <LogoMark className="h-[36px]" />
          <span className="text-[20px] font-medium text-dash-text">TrioPay</span>
        </Link>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-[6px] text-[14px] text-dash-muted hover:text-dash-text"
        >
          <ArrowLeft size={15} aria-hidden /> Back to dashboard
        </Link>
      </header>

      <main className="mx-auto w-full max-w-[620px] px-[16px] py-[36px] sm:py-[48px]">
        <div className="flex items-center gap-[14px]">
          <span className="grid size-[48px] shrink-0 place-items-center rounded-[4px] border border-dash-line bg-white">
            <Building2 size={24} strokeWidth={1.5} className="text-[#4aa3df]" aria-hidden />
          </span>
          <div>
            <h1 className="text-[22px] font-normal text-dash-text">Add a new business</h1>
            <p className="text-[14px] text-dash-muted">
              Start with the business profile. You&apos;ll finish its compliance details next.
            </p>
          </div>
        </div>

        <form
          className="mt-[24px] rounded-[4px] border border-dash-line bg-white shadow-[0_1px_2px_rgb(0_0_0/0.03)]"
          onSubmit={(e) => {
            e.preventDefault();
            void create();
          }}
        >
          <div className="flex items-center justify-between gap-3 px-[28px] py-[22px]">
            <h2 className="text-[15px] font-semibold text-dash-text">{profileStep.label}</h2>
            <span className="text-[14px] text-dash-muted">
              Step 1 of {visibleSteps(answers).length}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-x-[16px] gap-y-[22px] px-[28px] pb-[30px] sm:grid-cols-2">
            {visibleFields(profileStep, answers).map((f) => (
              <ComplianceField
                key={f.id}
                field={f}
                value={answers[f.id] ?? ""}
                answers={answers}
                onChange={(v) => set(f.id, v)}
                showError={touched}
                disabled={busy}
              />
            ))}

            <div className="border-t border-dash-line pt-[22px] sm:col-span-2">
              <label htmlFor="confirm-password" className="text-[15px] text-dash-muted">
                Your password<span className="text-dash-red">*</span>
              </label>
              <p className="mb-[8px] text-[13px] text-dash-muted">
                To add a business to your account, confirm it&apos;s you.
              </p>
              <input
                id="confirm-password"
                type="password"
                autoComplete="current-password"
                value={password}
                disabled={busy}
                onChange={(e) => setPassword(e.target.value)}
                className={cn(complianceInputCls, touched && !password && "border-dash-red")}
              />
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded-[4px] bg-[#fff4f4] px-[14px] py-[10px] text-[14px] text-dash-red sm:col-span-2"
              >
                {error}
              </p>
            ) : null}

            <div className="flex gap-[10px] pt-[4px] sm:col-span-2">
              <Button
                variant="secondary"
                size="lg"
                disabled={busy}
                onClick={() => void navigate({ to: "/dashboard" })}
              >
                Cancel
              </Button>
              <Button type="submit" size="lg" className="flex-1" disabled={busy}>
                {busy ? "Creating…" : "Create business and continue"}
              </Button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
