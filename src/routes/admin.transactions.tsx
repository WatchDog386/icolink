import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  AdminPageHeader,
  FilterChips,
  kes,
  Pill,
  SearchBox,
  TableCard,
  tdCls,
  thCls,
  when,
} from "@/components/app/admin/AdminUi";
import { adminApi } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/transactions")({
  component: AdminTransactionsPage,
});

const STATUSES = [
  { value: "", label: "All" },
  { value: "success", label: "Successful" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

const PROVIDERS = [
  { value: "", label: "Every channel" },
  { value: "mpesa", label: "M-Pesa" },
  { value: "airtel", label: "Airtel" },
  { value: "card", label: "Card" },
];

function AdminTransactionsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [provider, setProvider] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "payments", search, status, provider, page],
    queryFn: () => adminApi.payments({ search, status, provider, page }),
  });

  const reset = () => setPage(1);

  return (
    <div className="mx-auto max-w-[1280px] px-[16px] py-[26px] sm:px-[26px]">
      <AdminPageHeader
        title="Transactions"
        lead={
          data
            ? `${data.meta.total} payments across every merchant`
            : "Every payment on the gateway"
        }
      />

      <div className="mt-[20px] flex flex-wrap items-center gap-[10px]">
        <SearchBox
          value={search}
          onChange={(v) => {
            setSearch(v);
            reset();
          }}
          placeholder="Reference"
        />
        <FilterChips
          options={STATUSES}
          value={status}
          onChange={(v) => {
            setStatus(v);
            reset();
          }}
        />
        <FilterChips
          options={PROVIDERS}
          value={provider}
          onChange={(v) => {
            setProvider(v);
            reset();
          }}
        />
      </div>

      <TableCard
        isLoading={isLoading}
        error={error}
        isEmpty={!data || data.data.length === 0}
        emptyText="No payments match those filters."
        meta={data?.meta}
        page={page}
        onPage={setPage}
      >
        <thead>
          <tr>
            <th className={thCls}>Reference</th>
            <th className={thCls}>Merchant</th>
            <th className={thCls}>Channel</th>
            <th className={thCls}>Status</th>
            <th className={cn(thCls, "text-right")}>Amount</th>
            <th className={cn(thCls, "text-right")}>Fee</th>
            <th className={thCls}>When</th>
          </tr>
        </thead>
        <tbody>
          {data?.data.map((p) => (
            <tr key={p.id}>
              <td className={cn(tdCls, "numeric font-medium text-dash-text")}>{p.reference}</td>
              <td className={tdCls}>
                <span className="block text-dash-text">{p.merchant?.trading_name ?? "—"}</span>
                <span className="numeric block text-[12px] text-dash-muted">
                  {p.merchant?.id ?? ""}
                </span>
              </td>
              <td className={cn(tdCls, "capitalize text-dash-text")}>{p.provider}</td>
              <td className={tdCls}>
                <Pill value={p.status} />
              </td>
              <td className={cn(tdCls, "numeric text-right text-dash-text")}>
                {p.currency} {kes(p.amount)}
              </td>
              <td className={cn(tdCls, "numeric text-right font-semibold text-dash-action")}>
                {kes(p.fee_amount)}
              </td>
              <td className={cn(tdCls, "text-dash-muted")}>{when(p.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </TableCard>
    </div>
  );
}
