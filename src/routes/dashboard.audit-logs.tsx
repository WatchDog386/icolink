import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { auditLogs } from "@/lib/mock";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/audit-logs")({
  head: () => ({
    meta: [
      { title: "Audit Logs — PesaFlow" },
      { name: "description", content: "Security and compliance audit trail." },
      { property: "og:title", content: "Audit Logs — PesaFlow" },
      { property: "og:description", content: "Immutable audit log of all account activity." },
    ],
  }),
  component: AuditLogs,
});

type AuditLog = (typeof auditLogs)[number];

const columns: Column<AuditLog>[] = [
  { key: "id", header: "Event ID", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "at", header: "Time", cell: (r) => r.at },
  { key: "actor", header: "Actor", cell: (r) => r.actor },
  { key: "action", header: "Action", cell: (r) => r.action },
  { key: "resource", header: "Resource", cell: (r) => r.resource },
  { key: "ip", header: "IP", cell: (r) => <span className="font-mono text-xs">{r.ip}</span> },
];

function AuditLogs() {
  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Audit Logs"
        description="Immutable record of all security-relevant actions. Includes login, configuration changes, and data access."
      />

      <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
        <div className="text-[#00b87a] mb-6">
          <FolderX size={72} strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
          No audit logs found
        </h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-8">
          Audit logs appear here when security-relevant actions occur (login, configuration changes, data access).
        </p>
        <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-5 py-2.5 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-2 shadow-sm mx-auto" disabled>
          <Plus size={14} className="mr-2" />
          Export Logs
        </button>
      </div>

      {/* <SectionCard padded={false} title="Audit trail">
        <DataTable columns={columns} rows={auditLogs} caption="Audit logs" />
      </SectionCard> */}
    </div>
  );
}