import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, Plus, FolderX } from "lucide-react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, paymentLinks } from "@/lib/mock";
import { copyText, toast } from "@/lib/actions";

export const Route = createFileRoute("/dashboard/payment-links")({
  head: () => ({
    meta: [
      { title: "Payment Links — PesaFlow" },
      { name: "description", content: "Share a hosted checkout link with an amount, reference and expiry — no integration required." },
      { property: "og:title", content: "Payment Links — PesaFlow" },
      { property: "og:description", content: "Hosted checkout links with amount, reference and expiry." },
    ],
  }),
  component: PaymentLinks,
});

type PaymentLink = (typeof paymentLinks)[number];

const columns: Column<PaymentLink>[] = [
  {
    key: "title",
    header: "Link",
    cell: (r) => (
      <div>
        <p className="font-medium">{r.title}</p>
        <p className="numeric text-xs text-gray-500">pay.pesaflow.io/link/{r.id.slice(4)}</p>
      </div>
    ),
  },
  { key: "amt", header: "Amount", cell: (r) => <span className="numeric text-xs">{formatMoney(r.amount)}</span> },
  { key: "uses", header: "Payments", cell: (r) => r.uses },
  { key: "exp", header: "Expires", cell: (r) => r.expires },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  {
    key: "act",
    header: "",
    align: "right",
    cell: (r) => (
      <button
        onClick={(e) => {
          e.stopPropagation();
          copyText(`https://pay.pesaflow.io/link/${r.id.slice(4)}`, "Payment link copied");
        }}
        className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium hover:bg-gray-50"
      >
        <Copy size={14} /> Copy
      </button>
    ),
  },
];

function PaymentLinks() {
  const [rows, setRows] = useState(paymentLinks);
  const [dialogOpen, setDialogOpen] = useState(false);

  const createLink = (v: Record<string, string>) => {
    const id = `lnk_${Date.now().toString(36).slice(-6)}`;
    setRows((prev) => [
      {
        id,
        title: v["title"]!,
        amount: Math.max(1, Math.round(Number(v["amount"]) || 0)) * 100,
        uses: 0,
        status: "ACTIVE",
        expires: v["expires"] || new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    toast.success(`Payment link "${v["title"]}" created`);
  };

  const newButton = (className: string) => (
    <button
      onClick={() => setDialogOpen(true)}
      className={`bg-[#00b87a] hover:bg-[#00a36d] text-white rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] ${className}`}
    >
      <Plus size={14} className="mr-2" />
      New Link
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Payment links"
        description="Each link resolves to the hosted checkout page. No merchant secret ever reaches the browser."
        actions={
          <>
            <Link
              to="/pay/$reference"
              params={{ reference: "demo-link" }}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              Preview checkout
            </Link>
            {newButton("px-4 py-2 focus:ring-offset-1")}
          </>
        }
      />

      {rows.length > 0 ? (
        <SectionCard padded={false} title="Active and expired links">
          <DataTable columns={columns} rows={rows} caption="Payment links" />
        </SectionCard>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
          <div className="text-[#00b87a] mb-6">
            <FolderX size={72} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
            No payment links found
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Create hosted checkout links with amount, reference and expiry — no integration required.
          </p>
          {newButton("px-5 py-2.5 focus:ring-offset-2 shadow-sm mx-auto")}
        </div>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New payment link"
        description="Share a hosted checkout link — no integration required."
        fields={[
          { id: "title", label: "Link title", placeholder: "September retainer" },
          { id: "amount", label: "Amount (KES)", type: "number", placeholder: "45000" },
          { id: "expires", label: "Expiry date", placeholder: "YYYY-MM-DD", required: false },
        ]}
        submitLabel="Create link"
        onSubmit={createLink}
      />
    </div>
  );
}