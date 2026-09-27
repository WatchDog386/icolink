import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { errorText, useLiveQuery } from "@/components/app/live/ui";
import { liveApi, type BusinessPreferences } from "@/lib/live-api";
import { toast } from "@/lib/actions";

/**
 * The Settings pages' preferences, kept on the business by the API so the
 * whole team sees the same values and scheduled work (settlements, emails)
 * follows them.
 */

const KEY = ["live", "preferences"];

/** What a new business starts with; the same as the API's defaults. */
export const PREFERENCE_DEFAULTS: BusinessPreferences = {
  contact: { generalEmail: "", supportEmail: "", supportPhone: "", disputeEmails: "", website: "" },
  notifications: {
    successfulPayments: true,
    failedPayments: false,
    payouts: true,
    transfers: true,
    refunds: true,
    weeklySummary: true,
    customerReceipts: true,
    customerRefunds: true,
    subscriptionReminders: true,
  },
  collections: {
    mpesa: true,
    airtel: true,
    card: true,
    pesalink: false,
    usd: false,
    feeBearer: "business",
    receipts: true,
  },
  payouts: { schedule: "daily", receipts: true },
  system: { timezone: "Africa/Nairobi", dateFormat: "MMM d, yyyy", currency: "KES" },
};

type Section = keyof BusinessPreferences;

/**
 * One section of the preferences and a `save(patch, done?)` that shows the
 * change at once, sends only the changed keys, and puts the old values back
 * (with the API's reason) if the save is refused, e.g. for a role that may
 * not change settings. `done` is shown once the save has gone through.
 */
export function usePreferences<S extends Section>(section: S) {
  const queryClient = useQueryClient();
  const query = useLiveQuery(["preferences"], () => liveApi.preferences());
  const value: BusinessPreferences[S] = query.data?.data[section] ?? PREFERENCE_DEFAULTS[section];

  const save = useCallback(
    async (patch: Partial<BusinessPreferences[S]>, done?: string): Promise<boolean> => {
      const previous = queryClient.getQueryData<{ data: BusinessPreferences }>(KEY);
      const base = previous?.data ?? PREFERENCE_DEFAULTS;
      queryClient.setQueryData<{ data: BusinessPreferences }>(KEY, {
        data: { ...base, [section]: { ...base[section], ...patch } },
      });
      try {
        const saved = await liveApi.updatePreferences({ [section]: patch });
        queryClient.setQueryData(KEY, saved);
        if (done) toast.success(done);
        return true;
      } catch (err) {
        queryClient.setQueryData(KEY, previous);
        toast.error(errorText(err, "That didn't save. Try again."));
        return false;
      }
    },
    [queryClient, section],
  );

  return [value, save, query.isLoading] as const;
}
