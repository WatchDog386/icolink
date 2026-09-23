import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, Check, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  AdminPageFrame,
  kes,
  Pill,
  RailFigure,
  RailSection,
  when,
} from "@/components/app/admin/AdminUi";
import { adminApi, type AdminApplication, type MerchantStatus } from "@/lib/api";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/merchants/$id")({
  component: MerchantReviewPage,
});

/** A label/value row in the application. Missing answers are called out. */
function Field({ label, value }: { label: string; value: ReactNode }) {
  const empty = value === null || value === undefined || value === "";
  return (
    <div className="flex items-start justify-between gap-4 border-b border-dash-line py-[11px] last:border-b-0">
      <dt className="text-[14px] text-dash-muted">{label}</dt>
      <dd
        className={cn(
          "max-w-[60%] text-right text-[14px]",
          empty ? "italic text-dash-faint" : "text-dash-text",
        )}
      >
        {empty ? "Not provided" : value}
      </dd>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-[8px] border border-dash-line bg-white">
      <h2 className="border-b border-dash-line px-[20px] py-[14px] text-[15px] font-semibold text-dash-text">
        {title}
      </h2>
      <dl className="px-[20px] py-[4px]">{children}</dl>
    </section>
  );
}

function Declaration({ label, accepted }: { label: string; accepted: boolean }) {
  return (
    <div className="flex items-center gap-[9px] py-[9px] text-[14px]">
      <span
        className={cn(
          "grid size-[18px] shrink-0 place-items-center rounded-full",
          accepted ? "bg-dash-green/15 text-dash-green" : "bg-dash-red/12 text-dash-red",
        )}
      >
        {accepted ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />}
      </span>
      <span className={accepted ? "text-dash-text" : "text-dash-red"}>{label}</span>
    </div>
  );
}

function ApplicationBody({ application }: { application: AdminApplication }) {
  const { business, contact, owner, settlement, declarations } = application;
  return (
    <div className="mt-[16px] grid gap-[14px] lg:grid-cols-2">
      <Card title="Business">
        <Field label="Trading name" value={business.trading_name} />
        <Field label="Type" value={business.business_type} />
        <Field label="Industry" value={business.industry} />
        <Field label="Category" value={business.category} />
        <Field label="Team size" value={business.size} />
        <Field label="Expected annual volume" value={business.annual_volume} />
        <Field label="Country" value={business.country} />
        <Field label="Address" value={business.address} />
        <Field label="Website" value={business.website} />
        <Field label="What they do" value={business.description} />
      </Card>

      <div className="grid gap-[14px]">
        <Card title="Contact">
          <Field label="Name" value={contact.name} />
          <Field label="Email" value={contact.email} />
          <Field label="Phone" value={contact.phone} />
        </Card>

        <Card title="Owner">
          <Field label="Name" value={owner.name} />
          <Field label="ID type" value={owner.id_type} />
          <Field label="ID number" value={owner.id_number} />
          <Field label="Date of birth" value={owner.dob} />
          <Field label="Nationality" value={owner.nationality} />
          <Field
            label="Ownership"
            value={owner.ownership_percent === null ? null : `${owner.ownership_percent}%`}
          />
        </Card>
      </div>

      <Card title="Settlement account">
        <Field label="Bank" value={settlement.bank_name} />
        <Field label="Account name" value={settlement.account_name} />
        <Field label="Account number" value={settlement.account_number} />
        <Field label="Branch code" value={settlement.branch_code} />
        <Field label="Account type" value={settlement.account_type} />
      </Card>

      <section className="rounded-[8px] border border-dash-line bg-white">
        <h2 className="border-b border-dash-line px-[20px] py-[14px] text-[15px] font-semibold text-dash-text">
          Declarations
        </h2>
        <div className="px-[20px] py-[8px]">
          <Declaration label="Terms accepted" accepted={declarations.terms_accepted} />
          <Declaration label="Privacy policy accepted" accepted={declarations.privacy_accepted} />
          <Declaration
            label="AML obligations acknowledged"
            accepted={declarations.aml_acknowledged}
          />
          <Declaration
            label="Data processing accepted"
            accepted={declarations.data_processing_accepted}
          />
        </div>
      </section>
    </div>
  );
}

function MerchantReviewPage() {
  const { id } = useParams({ from: "/admin/merchants/$id" });
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [showReason, setShowReason] = useState<MerchantStatus | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "merchant", id],
    queryFn: () => adminApi.merchant(id),
  });

  const decide = useMutation({
    mutationFn: ({ status, why }: { status: MerchantStatus; why?: string }) =>
      adminApi.setMerchantStatus(id, status, why),
    onSuccess: (result) => {
      toast.success(`${result.id} is now ${result.status}.`);
      setShowReason(null);
      setReason("");
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: () => toast.error("Could not record that decision."),
  });

  if (isLoading) {
    return <p className="p-[26px] text-[15px] text-dash-muted">Loading application…</p>;
  }
  if (error || !data) {
    return <p className="p-[26px] text-[15px] text-dash-red">Could not load this merchant.</p>;
  }

  const tooShort = reason.trim().length < 10;

  const rail = (
    <>
      <RailSection label="Status">
        <div className="mt-[12px]">
          <Pill value={data.status} />
        </div>
        {data.reviewed_at ? (
          <p className="mt-[10px] text-[13px] text-dash-muted">
            Last reviewed {when(data.reviewed_at)}
            {data.reviewed_by ? ` by ${data.reviewed_by}` : ""}
          </p>
        ) : (
          <p className="mt-[10px] text-[13px] text-dash-muted">Not reviewed yet</p>
        )}
      </RailSection>

      <RailSection label="Settled volume">
        <RailFigure value={`KES ${kes(data.volume)}`} hint={`${data.transactions} payments`} />
      </RailSection>

      <RailSection label="Fees earned">
        <RailFigure value={`KES ${kes(data.fees)}`} hint="Your revenue from this merchant" />
      </RailSection>

      <RailSection>
        {/* The decision lives in the rail so it stays in view while the
            application is read. Declining opens the reason box first — it is
            never a one-click action. */}
        <p className="text-[15px] font-semibold text-dash-text">Decision</p>

        {showReason ? (
          <div className="mt-[14px] text-left">
            <label className="block text-[13px] font-medium text-dash-text">
              {showReason === "rejected"
                ? "Why is this declined, and what should they redo?"
                : "Why is this being suspended?"}
              <textarea
                autoFocus
                rows={5}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. The ID photo is unreadable. Please upload a clear picture of both sides and resubmit."
                className="mt-[7px] w-full rounded-[5px] border border-[#dedede] bg-white p-[10px] text-[13px] text-dash-text outline-none focus:border-dash-blue"
              />
            </label>
            <p className="mt-[6px] text-[12px] text-dash-muted">
              Sent to the applicant, so write it for them. At least 10 characters.
            </p>
            <div className="mt-[10px] flex gap-[8px]">
              <button
                disabled={tooShort || decide.isPending}
                onClick={() => decide.mutate({ status: showReason, why: reason.trim() })}
                className="flex-1 rounded-[5px] bg-dash-red px-[12px] py-[8px] text-[13px] font-semibold text-white transition-colors hover:bg-[#e04545] disabled:opacity-40"
              >
                {decide.isPending
                  ? "Saving…"
                  : showReason === "rejected"
                    ? "Decline application"
                    : "Suspend merchant"}
              </button>
              <button
                onClick={() => {
                  setShowReason(null);
                  setReason("");
                }}
                className="rounded-[5px] px-[12px] py-[8px] text-[13px] font-semibold text-dash-text ring-1 ring-[#dedede] transition-colors hover:bg-white"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-[14px] grid gap-[8px]">
            {data.status !== "active" ? (
              <button
                disabled={decide.isPending}
                onClick={() => decide.mutate({ status: "active" })}
                className="rounded-[5px] bg-dash-action px-[12px] py-[9px] text-[13px] font-semibold text-white transition-colors hover:bg-dash-action-hover disabled:opacity-40"
              >
                Approve and go live
              </button>
            ) : null}
            {data.status !== "rejected" ? (
              <button
                onClick={() => setShowReason("rejected")}
                className="rounded-[5px] px-[12px] py-[9px] text-[13px] font-semibold text-dash-red ring-1 ring-dash-red/30 transition-colors hover:bg-dash-red/8"
              >
                Decline with reason
              </button>
            ) : null}
            {data.status === "active" ? (
              <button
                onClick={() => setShowReason("suspended")}
                className="rounded-[5px] px-[12px] py-[9px] text-[13px] font-semibold text-dash-red ring-1 ring-dash-red/30 transition-colors hover:bg-dash-red/8"
              >
                Suspend
              </button>
            ) : null}
          </div>
        )}
      </RailSection>
    </>
  );

  return (
    <AdminPageFrame
      title={data.trading_name}
      lead={
        <>
          <span className="numeric">{data.id}</span>
          {data.email ? ` · ${data.email}` : ""} · joined {when(data.created_at)}
        </>
      }
      rail={rail}
    >
      <Link
        to="/admin/merchants"
        className="mt-[14px] inline-flex items-center gap-[6px] text-[14px] font-medium text-dash-action hover:underline"
      >
        <ArrowLeft size={14} strokeWidth={2} />
        All merchants
      </Link>

      {data.review_notes ? (
        <div className="mt-[16px] rounded-[8px] border border-dash-amber/40 bg-dash-amber/8 px-[18px] py-[14px]">
          <p className="text-[13px] font-bold uppercase tracking-[0.06em] text-dash-amber">
            Last decision note
          </p>
          <p className="mt-[6px] text-[14px] leading-[21px] text-dash-text">{data.review_notes}</p>
        </div>
      ) : null}

      {data.application === null ? (
        <div className="mt-[16px] rounded-[8px] border border-dash-line bg-white px-[20px] py-[26px]">
          <p className="text-[14px] text-dash-muted">
            This merchant has not submitted a compliance application yet, so there is nothing to
            review. Approving now would put them live without KYC.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-[16px] flex flex-wrap items-center gap-[10px] text-[14px] text-dash-muted">
            <span>Application</span>
            <Pill value={data.application.status} />
            {data.application.submitted_at ? (
              <span>submitted {when(data.application.submitted_at)}</span>
            ) : (
              <span>not submitted yet</span>
            )}
          </div>
          <ApplicationBody application={data.application} />
        </>
      )}

      <section className="mt-[14px] rounded-[8px] border border-dash-line bg-white">
        <h2 className="border-b border-dash-line px-[20px] py-[14px] text-[15px] font-semibold text-dash-text">
          People on this account
        </h2>
        <div className="px-[20px] py-[6px]">
          {data.users.length === 0 ? (
            <p className="py-[16px] text-[14px] text-dash-muted">No users yet.</p>
          ) : (
            data.users.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between border-b border-dash-line py-[12px] last:border-b-0"
              >
                <div>
                  <p className="text-[14px] font-medium text-dash-text">{u.name}</p>
                  <p className="text-[13px] text-dash-muted">{u.email}</p>
                </div>
                <div className="flex items-center gap-[12px] text-[13px]">
                  <span className="capitalize text-dash-muted">{u.role}</span>
                  <span
                    className={cn(
                      "font-semibold",
                      u.two_factor_enabled ? "text-dash-green" : "text-dash-amber",
                    )}
                  >
                    2FA {u.two_factor_enabled ? "on" : "off"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </AdminPageFrame>
  );
}
