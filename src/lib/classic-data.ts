import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  liveApi,
  type LiveApiKey,
  type LiveAuditLog,
  type LiveCustomer,
  type LiveDispute,
  type LivePayment,
  type LivePlan,
  type LiveProduct,
  type LiveRefund,
  type LiveReport,
  type LiveStorefront,
  type LiveTerminal,
  type LiveWebhookDelivery,
  type LiveSettlement,
  type LiveSubaccount,
  type LiveSubscriber,
  type LiveSubscription,
  type Paginated,
} from "@/lib/live-api";
import {
  channelLabel,
  customerName,
  type Payment,
  type PaymentStatus,
  type Provider,
  type Refund,
} from "@/lib/mock";

/**
 * The classic dashboard's data: the same API the new dashboard reads, turned
 * into the record shapes the classic pages were built around.
 *
 * Query keys start with "live" and the resource name, exactly like the new
 * dashboard's, so a refund issued in either invalidates both lists. Where the
 * API has no value for a field the classic page shows, the field is empty
 * (null, or "—" for text); nothing is invented.
 */

/**
 * The classic pages filter and page on screen, so they load the whole list:
 * 200 rows a request, up to 2,000 rows.
 */
const PER_PAGE = 200;
const MAX_PAGES = 10;

export interface ClassicList<T> {
  rows: T[];
  loading: boolean;
  error: unknown;
  refetch: () => void;
}

function useList<A, T>(
  name: string,
  fetch: (params: { per_page: number; page?: number }) => Promise<Paginated<A>>,
  map: (a: A) => T,
): ClassicList<T> {
  const q = useQuery({
    queryKey: ["live", name, "classic"],
    queryFn: async () => {
      const first = await fetch({ per_page: PER_PAGE });
      const pages = Math.min(first.meta.last_page, MAX_PAGES);
      const rest = await Promise.all(
        Array.from({ length: Math.max(pages - 1, 0) }, (_, i) =>
          fetch({ per_page: PER_PAGE, page: i + 2 }),
        ),
      );
      return [first, ...rest].flatMap((page) => page.data);
    },
  });
  const rows = useMemo(() => (q.data ?? []).map(map), [q.data, map]);
  return { rows, loading: q.isLoading, error: q.error, refetch: () => void q.refetch() };
}

const upper = (s: string | null | undefined) => (s ?? "").toUpperCase();
/** For resources the classic pages show as the API returns them. */
const same = <T>(x: T) => x;

/* ------------------------------------------------------------- payments */

export const toPayment = (p: LivePayment): Payment => ({
  id: p.id,
  reference: p.reference,
  provider_reference: p.provider_reference,
  customer: p.customer ?? "",
  amount: p.amount,
  currency: p.currency,
  fee_amount: p.fee_amount,
  net_amount: p.net_amount,
  provider: p.provider as Provider,
  status: upper(p.status) as PaymentStatus,
  created_at: p.created_at ?? "",
});

export const usePayments = () => useList("payments", liveApi.payments, toPayment);

/* -------------------------------------------------------------- refunds */

/** The API's refund states, in the classic page's words. */
const REFUND_STATUS: Record<string, string> = {
  processing: "PENDING",
  pending: "PENDING",
  processed: "PROCESSED",
  success: "PROCESSED",
  failed: "NEEDS_ATTENTION",
};

export const toRefund = (r: LiveRefund): Refund => {
  const status = REFUND_STATUS[r.status.toLowerCase()] ?? upper(r.status);
  return {
    id: r.id,
    payment: r.payment ?? "—",
    customer: customerName(r.customer),
    email: r.customer ?? "",
    amount: r.amount,
    transactionAmount: r.transaction_amount ?? r.amount,
    type: upper(r.type),
    status,
    channel: channelLabel(r.channel),
    rrn: null,
    initiatedBy: "—",
    created: r.created_at ?? r.created ?? "",
    refundedAt: status === "PROCESSED" ? (r.updated_at ?? null) : null,
    customerNote: "—",
    merchantNote: r.reason ?? "—",
    issue:
      status === "NEEDS_ATTENTION"
        ? "This refund didn't go through. Contact support to retry it."
        : null,
  };
};

export const useRefunds = () => useList("refunds", liveApi.refunds, toRefund);

/* ------------------------------------------------------------- disputes */

export interface Dispute {
  id: string;
  payment: string;
  customer: string;
  email: string;
  amount: number;
  category: string;
  reason: string;
  status: string;
  created: string;
  dueBy: string | null;
  resolvedAt: string | null;
}

export const toDispute = (d: LiveDispute): Dispute => {
  const status = upper(d.status);
  return {
    id: d.id,
    payment: d.payment ?? "—",
    customer: customerName(d.customer),
    email: d.customer ?? "",
    amount: d.amount,
    category: "Dispute",
    reason: d.reason ?? "—",
    status,
    created: d.created ?? "",
    dueBy: d.respond_by ?? null,
    resolvedAt: status === "WON" || status === "LOST" ? (d.updated_at ?? null) : null,
  };
};

export const useDisputes = () => useList("disputes", liveApi.disputes, toDispute);

/* ------------------------------------------------------------ customers */

export interface Customer {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string | null;
  payments: number;
  spend: number;
  first: string;
  blacklisted: boolean;
}

export const toCustomer = (c: LiveCustomer): Customer => ({
  id: c.id,
  code: c.id,
  name: customerName(c.email),
  email: c.email,
  phone: c.phone,
  payments: c.payments ?? 0,
  spend: c.spend ?? 0,
  first: c.first_seen ?? "",
  blacklisted: false,
});

export const useCustomers = () => useList("customers", liveApi.customers, toCustomer);

/* ----------------------------------------------------------- audit logs */

export interface AuditEntry {
  id: string;
  actor: string;
  email: string;
  action: string;
  activity: string;
  ip: string;
  userAgent: string;
  at: string;
}

export const toAuditEntry = (l: LiveAuditLog): AuditEntry => ({
  id: l.id,
  actor: l.actor,
  email: l.actor.includes("@") ? l.actor : "",
  action: l.action,
  activity: [l.action.replaceAll("_", " "), l.resource].filter(Boolean).join(" — "),
  ip: l.ip ?? "—",
  userAgent: l.user_agent ?? "—",
  at: l.created_at ?? l.at ?? "",
});

export const useAuditLogs = () => useList("audit-logs", liveApi.auditLogs, toAuditEntry);

/* -------------------------------------------------------- subscriptions */

export interface Subscription {
  id: string;
  code: string;
  customer: string;
  email: string;
  plan: string;
  amount: number;
  status: string;
  nextPayment: string | null;
  created: string;
}

export const toSubscription = (s: LiveSubscription): Subscription => ({
  id: s.id,
  code: s.id,
  customer: customerName(s.customer),
  email: s.customer ?? "",
  plan: s.plan ?? "—",
  amount: s.amount ?? 0,
  status: upper(s.status),
  nextPayment: s.currentPeriodEnd,
  created: s.created ?? "",
});

export const useSubscriptions = () =>
  useList("subscriptions", liveApi.subscriptions, toSubscription);

/* ---------------------------------------------------------- subscribers */

export interface Subscriber {
  id: string;
  customer: string;
  email: string;
  plan: string;
  status: string;
  nextBilling: string | null;
  since: string | null;
}

export const toSubscriber = (s: LiveSubscriber): Subscriber => ({
  id: s.id,
  customer: customerName(s.email ?? s.customer),
  email: s.email ?? "",
  plan: s.plan ?? "—",
  status: upper(s.status),
  nextBilling: s.nextBilling,
  since: s.since ?? null,
});

export const useSubscribers = () => useList("subscribers", liveApi.subscribers, toSubscriber);

/* ---------------------------------------------------------- subaccounts */

export interface Subaccount {
  id: string;
  name: string;
  email: string;
  status: string;
  created: string;
}

export const toSubaccount = (s: LiveSubaccount): Subaccount => ({
  id: s.id,
  name: s.name,
  email: s.email,
  status: upper(s.status),
  created: s.created ?? "",
});

export const useSubaccounts = () => useList("subaccounts", liveApi.subaccounts, toSubaccount);

/* ---------------------------------------------------- payouts & balance */

/** A settlement to the merchant's own account: what the classic pages call a payout. */
export interface Payout {
  id: string;
  /** Net amount paid out. */
  amount: number;
  gross: number;
  fees: number;
  currency: string;
  status: string;
  /** The day of payments it covers. */
  requested: string;
}

export const toPayout = (s: LiveSettlement): Payout => ({
  id: s.id,
  amount: s.net,
  gross: s.gross,
  fees: s.fees,
  currency: s.currency,
  status: upper(s.status),
  requested: s.period ?? "",
});

export const useSettlements = () => useList("settlements", liveApi.settlements, toPayout);

/** Available balance from the ledger. */
export function useBalance(currency = "KES") {
  const q = useQuery({
    queryKey: ["live", "balance", currency, "classic"],
    queryFn: () => liveApi.balanceHistory({ currency }),
  });
  return { balance: q.data?.balance ?? 0, loading: q.isLoading, error: q.error };
}

/* ---------------------------------------------------------------- plans */

export interface Plan {
  id: string;
  code: string;
  name: string;
  amount: number;
  currency: string;
  interval: string;
  subscribers: number;
  status: string;
  created: string;
}

export const toPlan = (p: LivePlan): Plan => ({
  id: p.id,
  code: p.id,
  name: p.name,
  amount: p.amount,
  currency: p.currency,
  interval: p.interval,
  subscribers: p.subscribers ?? 0,
  status: upper(p.status),
  created: p.created ?? "",
});

export const usePlans = () => useList("plans", liveApi.plans, toPlan);

/* ------------------------------------------------------------- commerce */

export const useProducts = () =>
  useList<LiveProduct, LiveProduct>("products", liveApi.products, same);

export interface Storefront extends Omit<LiveStorefront, "status"> {
  status: string;
}

export const useStorefronts = () =>
  useList("storefronts", liveApi.storefronts, (s: LiveStorefront): Storefront => ({
    ...s,
    status: upper(s.status),
  }));

export interface Terminal extends Omit<LiveTerminal, "status"> {
  status: string;
}

export const useTerminals = () =>
  useList("terminals", liveApi.terminals, (t: LiveTerminal): Terminal => ({
    ...t,
    status: upper(t.status),
  }));

/* ------------------------------------------------------------ developers */

export const useReports = () => useList<LiveReport, LiveReport>("reports", liveApi.reports, same);

export const useWebhookDeliveries = () =>
  useList<LiveWebhookDelivery, LiveWebhookDelivery>(
    "webhook-deliveries",
    liveApi.webhookDeliveries,
    same,
  );

export const useApiKeys = () =>
  useList("api-keys", liveApi.apiKeys, (k: LiveApiKey) => ({ ...k, status: upper(k.status) }));
