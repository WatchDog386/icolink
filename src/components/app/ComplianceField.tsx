import { toast } from "@/lib/actions";
import {
  answered,
  optionsFor,
  type Answers,
  type ComplianceField as FieldDef,
} from "@/lib/compliance";
import { cn } from "@/lib/utils";

/** Fields that get a "Help" link beside their label, as on Paystack. */
const HELP: Record<string, string> = {
  industry: "Pick the industry most of your revenue comes from.",
  category: "Be as specific as you can — it decides which payment methods we can enable.",
  business_type:
    "Starter businesses can collect up to KES 600,000 in total and can't send transfers. Registered businesses have no limit; they upload their registration documents (a CR-12 too, for limited companies).",
  registration_type:
    "Sole proprietorships and partnerships are registered under the Registration of Business Names Act; limited companies and NGOs hold a certificate of incorporation.",
  settlement_method:
    "Registered businesses are paid into a bank account in the business's name. Starter businesses can use the owner's bank account or M-Pesa.",
};

export const complianceInputCls =
  "h-[40px] w-full rounded-[4px] border border-[#dcdcdc] bg-white px-[12px] text-[15px] text-dash-text outline-none transition-colors placeholder:text-dash-faint focus:border-dash-blue disabled:cursor-not-allowed disabled:bg-[#f7f7f7] disabled:text-dash-muted";

/** One question on the compliance form, in the onboarding dashboard's style. */
export function ComplianceField({
  field,
  value,
  answers,
  onChange,
  showError,
  error,
  disabled = false,
  idPrefix = "kyc",
}: {
  field: FieldDef;
  value: string;
  /** Every answer on the form, for lists that depend on earlier ones. */
  answers: Answers;
  onChange: (v: string) => void;
  showError: boolean;
  /** A message from the server for this field. */
  error?: string | undefined;
  disabled?: boolean;
  idPrefix?: string;
}) {
  const id = `${idPrefix}-${field.id}`;
  const missing = showError && field.required && !answered(field, answers);
  const message = error ?? (missing ? "This field is required" : null);
  const span = field.half ? "" : "sm:col-span-2";

  if (field.type === "checkbox") {
    return (
      <label
        className={cn(
          "flex items-start gap-[12px] text-[15px] text-dash-text sm:col-span-2",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
      >
        <input
          type="checkbox"
          checked={value === "yes"}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked ? "yes" : "")}
          className="mt-[3px] size-[16px] accent-dash-green"
        />
        <span>
          {field.declaration ? (
            <>
              I accept the{" "}
              {field.link ? (
                // Opens the document beside the form; following the link
                // doesn't tick the box.
                <a
                  href={field.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-dash-blue hover:underline"
                >
                  {field.label}
                </a>
              ) : (
                <span className="text-dash-blue">{field.label}</span>
              )}
            </>
          ) : (
            field.label
          )}
          {field.required ? <span className="text-dash-red">*</span> : null}
          {message ? (
            <span className="block text-[13px] text-dash-red">{error ?? "Required"}</span>
          ) : null}
        </span>
      </label>
    );
  }

  if (field.type === "yesno") {
    return (
      <fieldset className={span} disabled={disabled}>
        <legend className="mb-[8px] text-[15px] text-dash-muted">
          {field.label}
          {field.required ? <span className="text-dash-red">*</span> : null}
        </legend>
        <div className="flex gap-[10px]">
          {(["yes", "no"] as const).map((choice) => (
            <label
              key={choice}
              className={cn(
                "flex h-[40px] flex-1 items-center gap-[10px] rounded-[4px] border px-[12px] text-[15px] transition-colors",
                value === choice
                  ? "border-dash-blue bg-[#f3f8fd] text-dash-text"
                  : "border-[#dcdcdc] text-dash-text",
                missing && "border-dash-red",
                disabled ? "cursor-not-allowed bg-[#f7f7f7]" : "cursor-pointer",
              )}
            >
              <input
                type="radio"
                name={id}
                value={choice}
                checked={value === choice}
                onChange={() => onChange(choice)}
                className="size-[15px] accent-dash-blue"
              />
              {choice === "yes" ? "Yes" : "No"}
            </label>
          ))}
        </div>
        {field.hint ? (
          <p className="mt-[8px] text-[13px] leading-[19px] text-dash-muted">{field.hint}</p>
        ) : null}
        {message ? <p className="mt-[6px] text-[13px] text-dash-red">{message}</p> : null}
      </fieldset>
    );
  }

  const options = optionsFor(field, answers);
  // An answer saved before this question was a list still shows.
  const unknown =
    field.type === "select" &&
    field.keepUnknown &&
    value &&
    !options.some((o) => o.value === value);
  const invalid = Boolean(message);

  return (
    <div className={span}>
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
            value={options.some((o) => o.value === value) || unknown ? value : ""}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            className={cn(
              complianceInputCls,
              "appearance-none pr-[34px]",
              invalid && "border-dash-red",
            )}
          >
            <option value="">{field.placeholder ?? "Select…"}</option>
            {unknown ? <option value={value}>{value}</option> : null}
            {options.map((o) => (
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
          rows={4}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className={cn(
            complianceInputCls,
            "h-auto py-[10px] leading-[22px]",
            invalid && "border-dash-red",
          )}
        />
      ) : (
        <input
          id={id}
          type={field.type}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          {...(field.type === "date"
            ? { max: field.max ?? new Date().toISOString().slice(0, 10) }
            : {})}
          {...(field.type === "number" ? { min: field.min ?? "0", max: field.max ?? "" } : {})}
          {...(field.type === "tel" ? { autoComplete: "tel" } : {})}
          className={cn(complianceInputCls, invalid && "border-dash-red")}
        />
      )}
      {field.id === "business_type" ? (
        <p className="mt-[10px] text-[14px] leading-[20px] text-dash-muted">
          Upload valid business registration documents and get access to full features.{" "}
          <button
            type="button"
            onClick={() => toast.info(HELP["business_type"]!)}
            className="text-dash-blue hover:underline"
          >
            Learn more.
          </button>
        </p>
      ) : field.hint ? (
        <p className="mt-[8px] text-[13px] leading-[19px] text-dash-muted">{field.hint}</p>
      ) : null}
      {message ? <p className="mt-[6px] text-[13px] text-dash-red">{message}</p> : null}
    </div>
  );
}
