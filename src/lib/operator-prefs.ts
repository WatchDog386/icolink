/**
 * Operator console preferences that belong to this browser.
 *
 * Kept in localStorage on purpose: they are a per-person convenience, not
 * platform configuration, and nothing here changes how the gateway behaves
 * for merchants.
 */
const PREF_KEY = "ICOLINK-operator-prefs";

export interface OperatorPrefs {
  /** Days the overview reports on when it opens. */
  defaultWindow: string;
}

export const WINDOW_OPTIONS = ["7", "30", "90"] as const;

const DEFAULTS: OperatorPrefs = { defaultWindow: "30" };

export function readOperatorPrefs(): OperatorPrefs {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    const saved = raw ? (JSON.parse(raw) as Partial<OperatorPrefs>) : {};
    const window = (WINDOW_OPTIONS as readonly string[]).includes(saved.defaultWindow ?? "")
      ? saved.defaultWindow!
      : DEFAULTS.defaultWindow;
    return { defaultWindow: window };
  } catch {
    return DEFAULTS;
  }
}

/** Returns false when the browser would not store it. */
export function saveOperatorPrefs(prefs: OperatorPrefs): boolean {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}
