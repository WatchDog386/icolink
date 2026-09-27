import { useLiveQuery } from "@/components/app/live/ui";
import { liveApi, type LiveRecipient } from "@/lib/live-api";

/**
 * People and businesses the merchant sends transfers to, saved by the API
 * (`/v1/transfer-recipients`) so the whole team shares one list.
 */
export type Recipient = LiveRecipient;

export const RECIPIENT_TYPES = [
  { value: "mpesa", label: "M-Pesa" },
  { value: "airtel", label: "Airtel Money" },
  { value: "bank", label: "Bank account" },
];

export const recipientType = (type: Recipient["type"]) =>
  RECIPIENT_TYPES.find((t) => t.value === type)?.label ?? type;

/** "0712 345 678", "+254712345678" or "712345678" to the API's 254712345678. */
export const toMsisdn = (phone: string) => {
  const digits = phone.replace(/[\s()+-]/g, "");
  const m = /^(?:254|0)?([17]\d{8})$/.exec(digits);
  return m ? `254${m[1]}` : null;
};

export const useRecipients = () => useLiveQuery(["recipients"], () => liveApi.recipients());
