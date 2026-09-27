import { useLiveQuery } from "@/components/app/live/ui";
import { liveApi, type LivePayoutAccount } from "@/lib/live-api";

/**
 * Where a business is paid: bank accounts and M-Pesa numbers, Paybills or
 * Tills, kept by the API (`/v1/payout-accounts`). Settlements go to the
 * primary account; a withdrawal can go to any of them. Both dashboards read
 * the same list.
 */
export type PayoutAccount = LivePayoutAccount;

export const usePayoutAccounts = () =>
  useLiveQuery(["payout-accounts"], () => liveApi.payoutAccounts());

/** "Equity Bank •••• 9012" */
export const describeAccount = (a: PayoutAccount) => `${a.provider} •••• ${a.number.slice(-4)}`;
