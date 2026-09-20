import { createFileRoute } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Check,
  CheckCheck,
  CheckCircle2,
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

  const currentStep = complianceSteps[activeStep];
  if (!currentStep) return null;
  const completedSteps = complianceSteps.slice(0, activeStep).every((s) => 
    s.fields.every((f) => !f.required || profile[f.id as keyof ComplianceProfile])
  );

  const handleFieldChange = (fieldId: string, value: string) => {
    setProfile((prev) => ({ ...prev, [fieldId]: value }));
  };

  const canProceed = currentStep.fields.every((f) => !f.required || profile[f.id as keyof ComplianceProfile]);

  return (
    <div className="flex-1 overflow-y-auto relative p-8 flex bg-[#f9fafb]">
      
      {/* Left Progress Nav */}
      <div className="w-[180px] mr-8 flex-shrink-0">
        {/* Blue Icon Graphic */}
        <div className="w-12 h-10 mb-8 flex flex-col justify-between">
           <div className="w-full h-[8px] bg-[#00c3f7] rounded-sm"></div>
           <div className="w-full h-[8px] bg-[#00c3f7] rounded-sm"></div>
           <div className="w-2/3 h-[8px] bg-[#00c3f7] rounded-sm"></div>
        </div>

        {/* Vertical Steps */}
        <div className="relative ml-2">
          <div className="absolute top-2 bottom-4 left-[9px] w-px bg-green-200 -z-10"></div>
          
          {complianceSteps.map((step, index) => (
            <StepItem
              key={step.id}
              label={step.label}
              isActive={index === activeStep}
              isCompleted={index < activeStep}
              onClick={() => setActiveStep(index)}
            />
          ))}
        </div>
      </div>

      {/* Center Form Card */}
      <div className="bg-white rounded-md shadow-sm border border-gray-100 p-8 max-w-[640px] flex-1">
        <div className="space-y-6">
          <div className="mb-4">
            <h3 className="text-lg font-medium text-gray-900">{currentStep.label}</h3>
            <p className="text-sm text-gray-500">{currentStep.detail}</p>
          </div>

          <div className="space-y-4">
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
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-between mt-10 pt-6 border-t border-gray-100">
          <button
            onClick={() => setActiveStep((p) => Math.max(0, p - 1))}
            disabled={activeStep === 0}
            className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Back
          </button>
          <div className="flex items-center space-x-3">
            {activeStep < complianceSteps.length - 1 ? (
              <button
                onClick={() => setActiveStep((p) => Math.min(complianceSteps.length - 1, p + 1))}
                disabled={!canProceed}
                className="px-4 py-2 bg-[#00b87a] text-white rounded text-sm font-medium hover:bg-[#00a36d] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            ) : (
              <button
                className="px-4 py-2 bg-[#00b87a] text-white rounded text-sm font-medium hover:bg-[#00a36d]"
              >
                Submit for Review
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Right Stamp Graphic */}
      <div className="absolute top-8 right-8 opacity-30 pointer-events-none hidden xl:block">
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
              {activeStep === complianceSteps.length - 1 && canProceed ? "READY" : "PENDING"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Helper Components */
function StepItem({ label, isActive, isCompleted, onClick }: { label: string; isActive: boolean; isCompleted: boolean; onClick: () => void }) {
  return (
    <div className="flex items-center space-x-4 mb-6 cursor-pointer" onClick={onClick}>
      <div className={`bg-white relative z-10 rounded-full flex items-center justify-center w-8 h-8 transition-colors ${
        isCompleted ? 'bg-[#25c16f] border-[#25c16f]' : isActive ? 'bg-[#00c3f7] border-[#00c3f7]' : 'bg-gray-100 border-gray-300'
      } border-2`}>
        {isCompleted ? (
          <CheckCircle2 size={16} className="text-white" fill="white" color="white" />
        ) : (
          <span className={`text-[11px] font-bold ${isActive ? 'text-[#00c3f7]' : 'text-gray-400'}`}>
            {complianceSteps.findIndex(s => s.label === label) + 1}
          </span>
        )}
      </div>
      <span className={`text-sm ${isActive ? 'text-gray-900 font-medium' : isCompleted ? 'text-gray-700' : 'text-gray-400'}`}>
        {label}
      </span>
    </div>
  );
}

function FormField({ field, value, onChange, error }: { field: ComplianceStep['fields'][0]; value: string; onChange: (id: string, value: string) => void; error: boolean }) {
  return (
    <div>
      <label className="block text-sm text-gray-500 mb-1">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      {field.type === "textarea" ? (
        <textarea
          value={value}
          onChange={(e) => onChange(field.id, e.target.value)}
          placeholder={field.placeholder}
          rows={3}
          className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#00c3f7] ${
            error ? 'border-red-300 bg-red-50' : 'border-gray-300'
          }`}
        />
      ) : field.type === "select" ? (
        <select
          value={value}
          onChange={(e) => onChange(field.id, e.target.value)}
          className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#00c3f7] ${
            error ? 'border-red-300 bg-red-50' : 'border-gray-300'
          }`}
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
          className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#00c3f7] ${
            error ? 'border-red-300 bg-red-50' : 'border-gray-300'
          }`}
        />
      )}
      {error && <p className="mt-1 text-xs text-red-500">This field is required</p>}
    </div>
  );
}