import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, Check, FileText, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  AdminPageFrame,
  kes,
  Pill,
  RailFigure,
  RailSection,
  when,
} from "@/components/app/admin/AdminUi";
import { adminApi, ApiError, type AdminApplication, type MerchantStatus } from "@/lib/api";
import { toast } from "@/lib/actions";
import {
  ANNUAL_VOLUMES,
  BUSINESS_TYPES,
  categoryLabel,
  COUNTRIES,
  DOCUMENTS,
  documentSlots,
  ID_TYPES,
  idHasBack,
  INDUSTRIES,
  KENYAN_BANKS,
  labelOf,
  REGISTRATION_TYPES,
  ROLE_LABEL,
  SIZES,
  type CompliancePerson,
} from "@/lib/compliance";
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

/** Opens a KYC document with the operator's token. */
function ViewButton({ merchantId, documentId }: { merchantId: string; documentId: number }) {
  return (
    <button
      type="button"
      onClick={() =>
        adminApi
          .openDocument(merchantId, documentId)
          .catch(() => toast.error("Could not open that document."))
      }
      className="inline-flex items-center gap-[5px] text-[14px] font-medium text-dash-action hover:underline"
    >
      <FileText size={14} strokeWidth={2} aria-hidden />
      View
    </button>
  );
}

/** The API's missing-item codes, in words an operator can scan. */
function describeMissing(code: string, people: CompliancePerson[]): string {
  if (code === "people") return "Owners / directors";
  const person = /^people\.(\d+)\.(.+)$/.exec(code);
  if (person) {
    const who = people.find((p) => String(p.id) === person[1]);
    const name = who ? `${who.first_name} ${who.last_name}` : "A person";
    const field = person[2]!;
    return `${name}: ${DOCUMENTS[field]?.label ?? field.replace(/_/g, " ")}`;
  }
  if (code.startsWith("documents.")) {
    const type = code.slice("documents.".length);
    return DOCUMENTS[type]?.label ?? type;
  }
  return code.replace(/_/g, " ");
}

function ApplicationBody({
  merchantId,
  application,
}: {
  merchantId: string;
  application: AdminApplication;
}) {
  const { business, contact, people, documents, settlement, declarations, missing } = application;
  const registered = business.business_type === "registered";
  const office = [contact.address, contact.city, contact.county, contact.postal_code]
    .filter(Boolean)
    .join(", ");
  const socials = [
    contact.twitter && `X ${contact.twitter}`,
    contact.instagram && `Instagram ${contact.instagram}`,
    contact.facebook && `Facebook ${contact.facebook}`,
  ]
    .filter(Boolean)
    .join(" · ");
  const requiredDocs = documentSlots({
    business_type: business.business_type ?? "",
    registration_type: business.registration_type ?? "",
  });

  return (
    <div className="mt-[16px] grid gap-[14px]">
      {missing.length > 0 ? (
        <div className="rounded-[8px] border border-dash-amber/40 bg-dash-amber/8 px-[18px] py-[14px]">
          <p className="text-[13px] font-bold uppercase tracking-[0.06em] text-dash-amber">
            {missing.length} {missing.length === 1 ? "item" : "items"} still missing
          </p>
          <p className="mt-[6px] text-[14px] leading-[21px] text-dash-text">
            {missing.map((code) => describeMissing(code, people)).join(" · ")}
          </p>
        </div>
      ) : null}

      <div className="grid gap-[14px] lg:grid-cols-2">
        <Card title="Business">
          <Field label="Trading name" value={business.trading_name} />
          <Field label="Type" value={labelOf(BUSINESS_TYPES, business.business_type)} />
          {registered ? (
            <>
              <Field label="Legal name" value={business.legal_name} />
              <Field
                label="Registered as"
                value={labelOf(REGISTRATION_TYPES, business.registration_type)}
              />
              <Field label="Registration number" value={business.registration_number} />
              <Field label="Registered on" value={business.registration_date} />
              <Field
                label={business.country === "KE" ? "KRA PIN" : "Tax ID"}
                value={business.tax_pin}
              />
              <Field label="VAT number" value={business.vat_number} />
            </>
          ) : null}
          <Field
            label="Industry"
            value={INDUSTRIES[business.industry ?? ""]?.label ?? business.industry}
          />
          <Field label="Category" value={categoryLabel(business.industry, business.category)} />
          <Field label="Staff size" value={labelOf(SIZES, business.size)} />
          <Field
            label="Expected annual volume"
            value={labelOf(ANNUAL_VOLUMES, business.annual_volume)}
          />
          <Field label="Country" value={labelOf(COUNTRIES, business.country)} />
          <Field label="What they do" value={business.description} />
        </Card>

        <Card title="Contact">
          <Field label="Contact person" value={contact.name} />
          <Field label="Business email" value={contact.email} />
          <Field label="Phone" value={contact.phone} />
          <Field label="Support email" value={contact.support_email} />
          <Field label="Disputes email" value={contact.dispute_email} />
          <Field label="Office address" value={office} />
          {registered ? (
            <Field label="Registered address" value={contact.registered_address} />
          ) : null}
          <Field label="Website" value={contact.website} />
          <Field label="Social" value={socials} />
        </Card>
      </div>

      <section className="rounded-[8px] border border-dash-line bg-white">
        <h2 className="border-b border-dash-line px-[20px] py-[14px] text-[15px] font-semibold text-dash-text">
          Owners and directors
        </h2>
        {people.length === 0 ? (
          <p className="px-[20px] py-[16px] text-[14px] italic text-dash-faint">None added</p>
        ) : (
          <div className="divide-y divide-dash-line">
            {people.map((p) => (
              <div key={p.id} className="px-[20px] py-[14px]">
                <div className="flex flex-wrap items-center justify-between gap-[10px]">
                  <p className="text-[15px] font-medium text-dash-text">
                    {p.first_name} {p.last_name}
                    <span className="ml-[8px] text-[13px] font-normal text-dash-muted">
                      {ROLE_LABEL(p.role)}
                      {p.ownership_percent !== null ? ` · ${p.ownership_percent}%` : ""}
                    </span>
                  </p>
                  {p.is_pep ? (
                    <span className="rounded-full bg-dash-amber/12 px-[9px] py-[2px] text-[12px] font-semibold text-dash-amber">
                      Politically exposed
                    </span>
                  ) : null}
                </div>
                <dl className="mt-[6px] grid gap-x-[20px] sm:grid-cols-2">
                  <Field label="Date of birth" value={p.dob} />
                  <Field label="Nationality" value={p.nationality} />
                  <Field label={labelOf(ID_TYPES, p.id_type) ?? "ID"} value={p.id_number} />
                  <Field label="KRA PIN" value={p.kra_pin} />
                  <Field label="Phone" value={p.phone} />
                  <Field label="Email" value={p.email} />
                  <Field label="Address" value={p.address} />
                  <Field
                    label={idHasBack(p.id_type) ? "ID front" : "Passport photo page"}
                    value={
                      p.id_document ? (
                        <ViewButton merchantId={merchantId} documentId={p.id_document.id} />
                      ) : null
                    }
                  />
                  {idHasBack(p.id_type) || p.id_document_back ? (
                    <Field
                      label="ID back"
                      value={
                        p.id_document_back ? (
                          <ViewButton merchantId={merchantId} documentId={p.id_document_back.id} />
                        ) : null
                      }
                    />
                  ) : null}
                </dl>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-[14px] lg:grid-cols-2">
        {registered ? (
          <Card title="Registration documents">
            {requiredDocs.length === 0 && documents.length === 0 ? (
              <Field label="Documents" value={null} />
            ) : null}
            {requiredDocs
              .filter((slot) => slot.required || documents.some((d) => d.type === slot.type))
              .map((slot) => {
                const doc = documents.find((d) => d.type === slot.type);
                return (
                  <Field
                    key={slot.type}
                    label={DOCUMENTS[slot.type]?.label ?? slot.type}
                    value={doc ? <ViewButton merchantId={merchantId} documentId={doc.id} /> : null}
                  />
                );
              })}
          </Card>
        ) : null}

        <Card title="Settlement account">
          <Field
            label="Paid to"
            value={
              settlement.method === "mpesa"
                ? "M-Pesa"
                : settlement.method === "bank"
                  ? "Bank account"
                  : null
            }
          />
          {settlement.method === "mpesa" ? (
            <Field label="M-Pesa number" value={settlement.mpesa_number} />
          ) : (
            <>
              <Field label="Bank" value={labelOf(KENYAN_BANKS, settlement.bank_name)} />
              <Field label="Account number" value={settlement.account_number} />
              <Field label="Branch" value={settlement.branch_code} />
              <Field label="Account type" value={settlement.account_type} />
              <Field label="Currency" value={settlement.currency} />
            </>
          )}
          <Field label="Account name" value={settlement.account_name} />
        </Card>

        <section className="rounded-[8px] border border-dash-line bg-white">
          <h2 className="border-b border-dash-line px-[20px] py-[14px] text-[15px] font-semibold text-dash-text">
            Service agreement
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
          <dl className="border-t border-dash-line px-[20px] py-[4px]">
            <Field
              label="Signed by"
              value={
                declarations.signatory_name
                  ? [declarations.signatory_name, declarations.signatory_title]
                      .filter(Boolean)
                      .join(", ")
                  : null
              }
            />
          </dl>
        </section>
      </div>
    </div>
  );
}

function MerchantReviewPage() {
  const { id } = useParams({ from: "/admin/merchants/$id" });
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [showReason, setShowReason] = useState<MerchantStatus | null>(null);
  const [confirmingApproval, setConfirmingApproval] = useState(false);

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
      setConfirmingApproval(false);
      setReason("");
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (err) =>
      toast.error(err instanceof ApiError ? err.message : "Could not record that decision."),
  });

  if (isLoading) {
    return (
      <AdminPageFrame title="Merchant">
        <p className="mt-[14px] text-[15px] text-dash-muted">Loading application…</p>
      </AdminPageFrame>
    );
  }
  if (error || !data) {
    return (
      <AdminPageFrame title="Merchant">
        <p className="mt-[14px] text-[15px] text-dash-red">Could not load this merchant.</p>
      </AdminPageFrame>
    );
  }

  const tooShort = reason.trim().length < 10;
  // Mirrors the API: going live needs an application that was submitted,
  // or one approved before a suspension.
  const canGoLive =
    data.application?.status === "in_review" || data.application?.status === "approved";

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
        ) : confirmingApproval ? (
          <div className="mt-[14px] text-left">
            <p className="text-[13px] leading-[20px] text-dash-text">
              Put {data.trading_name} live? They can take real payments as soon as you confirm.
            </p>
            <div className="mt-[10px] flex gap-[8px]">
              <button
                disabled={decide.isPending}
                onClick={() => decide.mutate({ status: "active" })}
                className="flex-1 rounded-[5px] bg-dash-action px-[12px] py-[8px] text-[13px] font-semibold text-white transition-colors hover:bg-dash-action-hover disabled:opacity-40"
              >
                {decide.isPending ? "Saving…" : "Yes, go live"}
              </button>
              <button
                onClick={() => setConfirmingApproval(false)}
                className="rounded-[5px] px-[12px] py-[8px] text-[13px] font-semibold text-dash-text ring-1 ring-[#dedede] transition-colors hover:bg-white"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-[14px] grid gap-[8px]">
            {data.status !== "active" ? (
              <>
                <button
                  disabled={!canGoLive || decide.isPending}
                  onClick={() => setConfirmingApproval(true)}
                  className="rounded-[5px] bg-dash-action px-[12px] py-[9px] text-[13px] font-semibold text-white transition-colors hover:bg-dash-action-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {data.status === "suspended" ? "Reinstate" : "Approve and go live"}
                </button>
                {canGoLive ? null : (
                  <p className="text-[12px] leading-[18px] text-dash-muted">
                    They can go live once they submit their compliance application.
                  </p>
                )}
              </>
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
            This merchant has not started a compliance application yet, so there is nothing to
            review. They can go live once they submit one.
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
          <ApplicationBody merchantId={data.id} application={data.application} />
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
