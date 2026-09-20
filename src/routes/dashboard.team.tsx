import { createFileRoute } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Check,
  CheckCheck,
  ChevronDown,
  CircleDollarSign,
  CreditCard,
  Eye,
  FileText,
  Flag,
  FolderOpen,
  Gauge,
  HelpCircle,
  Home,
  Layers,
  LayoutTemplate,
  List,
  MonitorSmartphone,
  PiggyBank,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Split,
  Store,
  User,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatCard } from "@/components/app/StatCard";
import { StatusPill } from "@/components/app/StatusPill";
import { CurrencyBadge } from "@/components/app/FxWidget";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { balances, formatMoney, payouts } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";
import {
  complianceSteps,
  initialComplianceProfile,
  type ComplianceStep,
  type ComplianceProfile,
} from "@/lib/mock";

export const Route = createFileRoute("/dashboard/team")({
  head: () => ({
    meta: [
      { title: "Compliance — PesaFlow" },
      {
        name: "description",
        content: "Business profile, KYC and compliance settings.",
      },
      { property: "og:title", content: "Compliance — PesaFlow" },
      {
        property: "og:description",
        content: "Business profile, KYC and compliance settings.",
      },
    ],
  }),
  component: Compliance,
});

function Compliance() {
  const [activeStep, setActiveStep] = useState(0);
  const [profile, setProfile] = useState<ComplianceProfile>(initialComplianceProfile);
  const [submitted, setSubmitted] = useState(false);

  const currentStep = complianceSteps[activeStep];
  if (!currentStep) return null;
  const completedSteps = complianceSteps.slice(0, activeStep).every((s) => 
    s.fields.every((f) => !f.required || profile[f.id as keyof ComplianceProfile])
  );

  const handleFieldChange = (fieldId: string, value: string) => {
    setProfile((prev) => ({ ...prev, [fieldId]: value }));
  };

  const canProceed = currentStep.fields.every((f) => !f.required || profile[f.id as keyof ComplianceProfile]);

  const progress = Math.round(((activeStep + 1) / complianceSteps.length) * 100);

  return (
    <div className="flex-1 overflow-y-auto relative bg-[#f9fafb]">
      <div className="flex w-full gap-10 p-8">
        {/* Left Progress Nav */}
        <div className="w-[200px] flex-shrink-0 pt-1">
          <img src="/logo.png" alt="PesaFlow logo" className="mb-10 h-12 w-auto object-contain" />

          {/* Vertical Steps */}
          <div>
            {complianceSteps.map((step, index) => (
              <StepItem
                key={step.id}
                index={index}
                label={step.label}
                isActive={index === activeStep}
                isCompleted={index < activeStep}
                isLast={index === complianceSteps.length - 1}
                onClick={() => setActiveStep(index)}
              />
            ))}
          </div>
        </div>

        {/* Center Form Card */}
        <div className="flex flex-1 justify-center xl:justify-start xl:pl-10">
        <div className="w-full max-w-[640px] self-start rounded-2xl border border-gray-200 bg-white p-8 shadow-[0_12px_40px_rgb(0_0_0/0.07)] sm:p-10">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-500">
              Step {activeStep + 1} of {complianceSteps.length}
            </p>
            <span className="numeric rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              {progress}%
            </span>
          </div>
          <div className="mb-8 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-[#00b87a]"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mb-7">
            <h3 className="text-2xl font-semibold tracking-tight text-gray-900">{currentStep.label}</h3>
            <p className="mt-1 text-base text-gray-500">{currentStep.detail}</p>
          </div>

          <div className="space-y-5">
            {currentStep.fields.map((field) => (
              <FormField
                key={field.id}
                field={field}
                value={profile[field.id as keyof ComplianceProfile] || ""}
                onChange={handleFieldChange}
                error={field.required && !profile[field.id as keyof ComplianceProfile]}
              />
            ))}
          </div>

          {/* Form Actions */}
          <div className="mt-10 flex items-center justify-between border-t border-gray-100 pt-6">
            <button
              onClick={() => setActiveStep((p) => Math.max(0, p - 1))}
              disabled={activeStep === 0}
              className="h-11 rounded-full border border-gray-300 px-6 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Back
            </button>
            {activeStep < complianceSteps.length - 1 ? (
              <button
                onClick={() => setActiveStep((p) => Math.min(complianceSteps.length - 1, p + 1))}
                disabled={!canProceed}
                className="h-11 rounded-full bg-[#00b87a] px-8 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#00a36d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={() => {
                  setSubmitted(true);
                  toast.success("Compliance profile submitted — review takes 1–2 business days");
                }}
                disabled={submitted || !canProceed}
                className="h-11 rounded-full bg-[#00b87a] px-8 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#00a36d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitted ? "Submitted for review ✓" : "Submit for Review"}
              </button>
            )}
          </div>
        </div>
        </div>
      </div>

      {/* Right Stamp Graphic */}
      <div className="absolute top-8 right-8 pointer-events-none hidden xl:block">
        <div className="relative w-40 h-40 flex items-center justify-center">
          <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-gray-500"></div>
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-gray-500"></div>
          
          <div className="absolute top-0 right-8 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[8px] border-b-gray-500 transform rotate-180"></div>
          <div className="absolute top-1/2 left-0 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-r-[8px] border-r-gray-500 transform -translate-x-full"></div>

          <div className="w-32 h-32 rounded-full border-4 border-gray-500 flex items-center justify-center transform -rotate-12 relative overflow-hidden">
            <div className="absolute inset-2 rounded-full border-[1.5px] border-gray-500 border-dashed"></div>
            <div className="absolute inset-0 flex items-center justify-center opacity-20">
              <div className="w-[150%] h-[150%] bg-[repeating-linear-gradient(45deg,transparent,transparent_2px,#6b7280_2px,#6b7280_4px)]"></div>
            </div>
            <span className="font-bold text-gray-600 tracking-[0.2em] text-lg bg-[#f9fafb] px-1 z-10">
              {submitted || (activeStep === complianceSteps.length - 1 && canProceed) ? "READY" : "PENDING"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Helper Components */
function StepItem({
  index,
  label,
  isActive,
  isCompleted,
  isLast,
  onClick,
}: {
  index: number;
  label: string;
  isActive: boolean;
  isCompleted: boolean;
  isLast: boolean;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="flex w-full items-start gap-3.5 text-left">
      <span className="flex flex-col items-center">
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition-colors",
            isCompleted && "border-[#00b87a] bg-[#00b87a] text-white",
            isActive && "border-[#00b87a] bg-white text-[#00b87a] shadow-[0_0_0_4px_rgb(0_184_122/0.15)]",
            !isActive && !isCompleted && "border-gray-300 bg-white text-gray-400",
          )}
        >
          {isCompleted ? <Check className="size-4" strokeWidth={3.5} /> : index + 1}
        </span>
        {!isLast && (
          <span className={cn("w-0.5 flex-1", isCompleted ? "bg-[#00b87a]" : "bg-gray-200")} style={{ minHeight: 28 }} />
        )}
      </span>
      <span
        className={cn(
          "pb-7 pt-1.5 text-[15px] leading-5",
          isActive ? "font-semibold text-gray-900" : isCompleted ? "font-medium text-gray-700" : "text-gray-400",
        )}
      >
        {label}
      </span>
    </button>
  );
}

function FormField({ field, value, onChange, error }: { field: ComplianceStep['fields'][0]; value: string; onChange: (id: string, value: string) => void; error: boolean }) {
  const inputCls = cn(
    "w-full rounded-xl border bg-white px-4 text-base text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:border-[#00b87a] focus:ring-2 focus:ring-[#00b87a]/20",
    error ? "border-red-300 bg-red-50/50" : "border-gray-300 hover:border-gray-400",
  );
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-gray-700">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      {field.type === "textarea" ? (
        <textarea
          value={value}
          onChange={(e) => onChange(field.id, e.target.value)}
          placeholder={field.placeholder}
          rows={4}
          className={cn(inputCls, "h-auto py-3 leading-relaxed")}
        />
      ) : field.type === "select" ? (
        <select
          value={value}
          onChange={(e) => onChange(field.id, e.target.value)}
          className={cn(inputCls, "h-12")}
        >
          <option value="">{field.placeholder || "Select..."}</option>
          {field.options?.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : (
        <input
          type={field.type === "number" ? "number" : "text"}
          value={value}
          onChange={(e) => onChange(field.id, e.target.value)}
          placeholder={field.placeholder}
          className={cn(inputCls, "h-12")}
        />
      )}
      {error && <p className="mt-1.5 text-sm text-red-500">This field is required</p>}
    </div>
  );
}