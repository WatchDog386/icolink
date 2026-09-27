import { usePersisted } from "@/components/app/live/ui";

/**
 * A reusable split of each payment between the business and its subaccounts.
 *
 * The API has no splits resource yet, so splits are kept per business in this
 * browser; the subaccounts themselves come from the API. Both dashboards read
 * the same list, so a split made in one shows up in the other.
 */
export interface SplitShare {
  subaccount: string;
  name: string;
  /** A whole percentage, or whole shillings for a flat split. */
  share: number;
}

export interface TransactionSplit {
  id: string;
  code: string;
  name: string;
  type: "percentage" | "flat";
  bearer: "account" | "subaccount" | "all";
  shares: SplitShare[];
  created: string;
}

export const BEARERS: { value: TransactionSplit["bearer"]; label: string }[] = [
  { value: "account", label: "Your business pays the fees" },
  { value: "subaccount", label: "Subaccounts pay the fees" },
  { value: "all", label: "Everyone pays in proportion" },
];

export const randomSplitCode = () => `SPL_${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

export const useTransactionSplits = () =>
  usePersisted<TransactionSplit[]>("transaction-splits", []);

/** "25%" or "KES 1,500". */
export const shareLabel = (split: TransactionSplit, share: number) =>
  split.type === "percentage" ? `${share}%` : `KES ${share.toLocaleString("en-KE")}`;
