import type { AdminInvoice, AdminReceipt } from "@/lib/api";
import { toast } from "@/lib/actions";

const COMPANY = {
  name: "ICOLINK",
  tagline: "Internet & Connectivity",
  email: "support@icolink.co.ke",
  phone: "+254 700 000 000",
  address: "Nakuru, Kenya",
};

const esc = (value: unknown): string =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const money = (minor: number): string =>
  `KES ${(minor / 100).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const dateLabel = (value: string | null | undefined): string => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return esc(value);
  return d.toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
};

const paymentLabel = (value: string | null | undefined): string =>
  (value ?? "—").replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

const itemRows = (
  items: { description: string; quantity: number; unit_price: number; amount: number }[],
) =>
  items.length > 0
    ? items
        .map(
          (item) => `<tr>
            <td>${esc(item.description)}</td>
            <td class="num">${esc(item.quantity)}</td>
            <td class="num">${money(item.unit_price)}</td>
            <td class="num">${money(item.amount)}</td>
          </tr>`,
        )
        .join("")
    : `<tr><td colspan="4" class="muted">No line items</td></tr>`;

function shell(title: string, number: string, status: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(title)} ${esc(number)}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px 36px; color: #14213d; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; font-size: 13px; line-height: 1.5; }
  .top { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; padding-bottom: 24px; border-bottom: 2px solid #0b3b6f; }
  .brand { font-size: 24px; font-weight: 800; color: #0b3b6f; letter-spacing: .04em; }
  .tagline { color: #667085; font-size: 12px; margin-top: 2px; }
  .company { color: #475467; font-size: 12px; margin-top: 10px; line-height: 1.7; }
  .doc { text-align: right; }
  .doc h1 { margin: 0; font-size: 26px; letter-spacing: .08em; color: #0b3b6f; }
  .doc .num { font-size: 13px; color: #344054; margin-top: 4px; font-weight: 600; }
  .status { display: inline-block; margin-top: 8px; padding: 3px 10px; border-radius: 999px; background: #eaf2ff; color: #0b3b6f; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; }
  .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin: 24px 0; }
  .label { font-size: 10px; text-transform: uppercase; letter-spacing: .08em; color: #667085; font-weight: 700; margin-bottom: 4px; }
  .value { font-size: 13px; color: #14213d; }
  .muted { color: #667085; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th { text-align: left; background: #f2f5f9; padding: 9px 10px; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #475467; }
  td { padding: 10px; border-bottom: 1px solid #e4e7ec; vertical-align: top; }
  .num { text-align: right; white-space: nowrap; }
  .totals { margin-left: auto; width: 300px; margin-top: 18px; }
  .totals td { border: none; padding: 5px 0; }
  .totals .grand td { border-top: 2px solid #0b3b6f; padding-top: 9px; font-weight: 700; font-size: 15px; color: #0b3b6f; }
  .notes { margin-top: 24px; padding-top: 16px; border-top: 1px solid #e4e7ec; color: #475467; }
  .notes strong { color: #14213d; display: block; margin-bottom: 4px; }
  .footer { margin-top: 32px; text-align: center; color: #98a2b3; font-size: 11px; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
  <div class="top">
    <div>
      <div class="brand">${esc(COMPANY.name)}</div>
      <div class="tagline">${esc(COMPANY.tagline)}</div>
      <div class="company">${esc(COMPANY.address)}<br/>${esc(COMPANY.phone)} · ${esc(COMPANY.email)}</div>
    </div>
    <div class="doc">
      <h1>${esc(title)}</h1>
      <div class="num">${esc(number)}</div>
      <span class="status">${esc(status.replaceAll("_", " "))}</span>
    </div>
  </div>
  ${body}
  <div class="footer">Thank you for choosing ICOLINK.</div>
</body>
</html>`;
}

function openPrint(html: string): void {
  const win = window.open("", "_blank", "width=920,height=760");
  if (!win) {
    toast.error("Allow pop-ups to print this document.");
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  window.setTimeout(() => win.print(), 250);
}

export function printInvoice(invoice: AdminInvoice): void {
  const body = `
    <div class="meta">
      <div>
        <div class="label">Billed to</div>
        <div class="value"><strong>${esc(invoice.customer_name)}</strong></div>
        <div class="muted">${esc(invoice.customer_email)}</div>
        ${invoice.customer_phone ? `<div class="muted">${esc(invoice.customer_phone)}</div>` : ""}
        ${invoice.customer_location ? `<div class="muted">${esc(invoice.customer_location)}</div>` : ""}
        ${invoice.client_account_number ? `<div class="muted">Account: ${esc(invoice.client_account_number)}</div>` : ""}
      </div>
      <div>
        <div class="label">Invoice details</div>
        <div class="value">Issued: ${dateLabel(invoice.invoice_date)}</div>
        <div class="value">Due: ${dateLabel(invoice.due_date)}</div>
        <div class="muted">Plan: ${esc(invoice.plan_name)}${invoice.plan_speed ? ` (${esc(invoice.plan_speed)})` : ""}</div>
        <div class="muted">Payment: ${paymentLabel(invoice.payment_method)}</div>
        <div class="muted">Terms: ${esc(invoice.payment_terms)}</div>
      </div>
    </div>
    <table>
      <thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Unit price</th><th class="num">Amount</th></tr></thead>
      <tbody>${itemRows(invoice.items)}</tbody>
    </table>
    <table class="totals">
      <tr><td>Subtotal</td><td class="num">${money(invoice.subtotal)}</td></tr>
      ${invoice.discount > 0 ? `<tr><td>Discount${invoice.discount_type === "percentage" ? ` (${invoice.discount}%)` : ""}</td><td class="num">-${money(invoice.discount_type === "percentage" ? (invoice.subtotal * invoice.discount) / 100 : invoice.discount)}</td></tr>` : ""}
      ${invoice.tax_amount > 0 ? `<tr><td>Tax (${invoice.tax_rate}%)</td><td class="num">${money(invoice.tax_amount)}</td></tr>` : ""}
      <tr class="grand"><td>Total</td><td class="num">${money(invoice.total_amount)}</td></tr>
      <tr><td>Amount paid</td><td class="num">${money(invoice.amount_paid)}</td></tr>
      <tr><td><strong>Balance due</strong></td><td class="num"><strong>${money(invoice.balance_due)}</strong></td></tr>
    </table>
    ${invoice.notes ? `<div class="notes"><strong>Notes</strong>${esc(invoice.notes)}</div>` : ""}
    ${invoice.terms ? `<div class="notes"><strong>Terms &amp; conditions</strong>${esc(invoice.terms)}</div>` : ""}
  `;
  openPrint(shell("INVOICE", invoice.invoice_number, invoice.status, body));
}

export function printReceipt(receipt: AdminReceipt): void {
  const body = `
    <div class="meta">
      <div>
        <div class="label">Received from</div>
        <div class="value"><strong>${esc(receipt.customer_name)}</strong></div>
        <div class="muted">${esc(receipt.customer_email)}</div>
        ${receipt.customer_phone ? `<div class="muted">${esc(receipt.customer_phone)}</div>` : ""}
        ${receipt.customer_location ? `<div class="muted">${esc(receipt.customer_location)}</div>` : ""}
      </div>
      <div>
        <div class="label">Receipt details</div>
        <div class="value">Receipt date: ${dateLabel(receipt.receipt_date)}</div>
        <div class="value">Payment date: ${dateLabel(receipt.payment_date)}</div>
        ${receipt.invoice_number ? `<div class="muted">Invoice: ${esc(receipt.invoice_number)}</div>` : ""}
        <div class="muted">Payment: ${paymentLabel(receipt.payment_method)}</div>
        ${receipt.payment_reference ? `<div class="muted">Reference: ${esc(receipt.payment_reference)}</div>` : ""}
      </div>
    </div>
    ${receipt.service_description ? `<p><strong>Service:</strong> ${esc(receipt.service_description)}</p>` : ""}
    <table>
      <thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Unit price</th><th class="num">Amount</th></tr></thead>
      <tbody>${itemRows(receipt.items)}</tbody>
    </table>
    <table class="totals">
      <tr><td>Subtotal</td><td class="num">${money(receipt.subtotal)}</td></tr>
      ${receipt.discount > 0 ? `<tr><td>Discount${receipt.discount_type === "percentage" ? ` (${receipt.discount}%)` : ""}</td><td class="num">-${money(receipt.discount_type === "percentage" ? (receipt.subtotal * receipt.discount) / 100 : receipt.discount)}</td></tr>` : ""}
      ${receipt.tax_amount > 0 ? `<tr><td>Tax (${receipt.tax_rate}%)</td><td class="num">${money(receipt.tax_amount)}</td></tr>` : ""}
      <tr class="grand"><td>Total</td><td class="num">${money(receipt.total)}</td></tr>
      <tr><td>Amount paid</td><td class="num">${money(receipt.amount_paid)}</td></tr>
      <tr><td><strong>Balance</strong></td><td class="num"><strong>${money(receipt.balance)}</strong></td></tr>
      ${receipt.refund_amount > 0 ? `<tr><td>Refunded</td><td class="num">${money(receipt.refund_amount)}</td></tr>` : ""}
    </table>
    ${receipt.notes ? `<div class="notes"><strong>Notes</strong>${esc(receipt.notes)}</div>` : ""}
    ${receipt.terms ? `<div class="notes"><strong>Terms &amp; conditions</strong>${esc(receipt.terms)}</div>` : ""}
  `;
  openPrint(shell("RECEIPT", receipt.receipt_number, receipt.status, body));
}
