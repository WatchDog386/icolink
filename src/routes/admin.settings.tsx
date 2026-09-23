import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Card, Page } from "@/components/app/PageHeader";
import { API_URL } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettingsPage,
});

/**
 * Console preferences that belong to this browser.
 *
 * Kept in localStorage on purpose: they are a per-person convenience, not
 * platform configuration, and nothing here changes how the gateway behaves
 * for merchants.
 */
const PREF_KEY = "triopay-operator-prefs";

interface Prefs {
  defaultWindow: string;
  confirmDestructive: boolean;
}

const DEFAULTS: Prefs = { defaultWindow: "30", confirmDestructive: true };

function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Prefs>) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

/** Same label/control row as the merchant settings tabs. */
function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid items-start gap-x-[30px] gap-y-[8px] py-[12px] sm:grid-cols-[200px_1fr]">
      <span className="text-[15px] font-medium text-dash-text sm:min-h-[40px] sm:pt-[8px] sm:text-right">
        {label}
        {hint ? (
          <span className="mt-[2px] block text-[13px] font-normal text-dash-muted">{hint}</span>
        ) : null}
      </span>
      <div className="flex min-h-[40px] min-w-0 flex-wrap items-center gap-[12px]">{children}</div>
    </div>
  );
}

function AdminSettingsPage() {
  const [prefs, setPrefs] = useState<Prefs>(() =>
    typeof window === "undefined" ? DEFAULTS : readPrefs(),
  );

  const save = (next: Prefs) => {
    setPrefs(next);
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(next));
    } catch {
      /* private mode — the preference simply will not persist */
    }
  };

  return (
    <Page
      title="Settings"
      help="How this console behaves for you. Nothing here changes the gateway itself."
    >
      <Card className="mx-auto w-full max-w-[1000px] sm:px-[40px]">
        <h2 className="pb-[18px] text-center text-[20px] text-dash-muted">Console Settings</h2>
        <div className="mx-auto max-w-[760px]">
          <Row
            label="Default reporting window"
            hint="Used when a page opens without a window chosen."
          >
            <select
              value={prefs.defaultWindow}
              onChange={(e) => save({ ...prefs, defaultWindow: e.target.value })}
              className="h-[40px] rounded-[5px] border border-[#dedede] bg-white px-[10px] text-[14px] text-dash-text outline-none focus:border-dash-blue"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </Row>
          <Row
            label="Confirm before suspending"
            hint="Ask again before an action that stops a merchant taking money."
          >
            <button
              role="switch"
              aria-checked={prefs.confirmDestructive}
              onClick={() => save({ ...prefs, confirmDestructive: !prefs.confirmDestructive })}
              className={cn(
                "relative h-[24px] w-[44px] rounded-full transition-colors",
                prefs.confirmDestructive ? "bg-dash-action" : "bg-[#d9d9d9]",
              )}
            >
              <span
                className={cn(
                  "absolute top-[3px] size-[18px] rounded-full bg-white transition-all",
                  prefs.confirmDestructive ? "left-[23px]" : "left-[3px]",
                )}
              />
            </button>
          </Row>
          <Row label="API endpoint" hint="Where this console reads from.">
            <code className="numeric text-[13px] text-dash-text">{API_URL}</code>
          </Row>
          <Row label="Operator access">
            <div className="min-w-0">
              <p className="text-[14px] leading-[22px] text-dash-muted">
                Operators are created and revoked on the server, never from this console — so a
                stolen session cannot create more of them.
              </p>
              <pre className="mt-[10px] overflow-x-auto rounded-[5px] bg-dash-row px-[12px] py-[10px] text-[13px] text-dash-text">
                {`php artisan platform:admin someone@triopay.io --create
php artisan platform:admin someone@triopay.io --revoke`}
              </pre>
              <Link
                to="/admin/users"
                search={{ filter: "operators" }}
                className="mt-[12px] inline-block text-[14px] font-semibold text-dash-action hover:underline"
              >
                See who currently has access →
              </Link>
            </div>
          </Row>
        </div>
      </Card>
    </Page>
  );
}
