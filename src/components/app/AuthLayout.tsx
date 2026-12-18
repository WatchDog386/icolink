import { Link } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import {
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { LogoMark } from "@/components/app/Logo";
import { DottedWorld } from "@/components/app/WorldMap";
import { authInput, authLabel } from "@/components/app/authStyles";
import { cn } from "@/lib/utils";

/** Nairobi's skyline on a clear day, the KICC at its centre (Unsplash, imsogabriel). */
const PANEL_PHOTO =
  "https://images.unsplash.com/photo-1741991110666-88115e724741?auto=format&fit=crop&w=1200&q=72";

/**
 * Auth screen shell (sign in, sign up, two-step, password reset), laid out as
 * a split card on the off-white page: a Nairobi photograph on the left with
 * a two-line headline set huge across it, and the form on a deep teal-navy
 * panel on the right over the hero's dotted world map. On phones the photo
 * shrinks to a band above the form and the card fills the screen.
 *
 * `headline` is the photo's two lines (small, then huge); `tagline` is the
 * title's muted second line ("Welcome back!"); `subtitle` is an optional
 * paragraph for screens that need to explain more. `wide` is for long forms
 * (sign-up): from `lg` the form panel opens at the width it has on sign-in
 * and spreads left over the photo to fill the card, so the whole form fits
 * in view, then its contents fade in (auth-spread in styles.css).
 *
 * Sizes are in px: the root font size is 14px, so rem utilities would come
 * out smaller than intended.
 */
export function AuthLayout({
  title,
  tagline,
  subtitle,
  children,
  footer,
  headline = ["Payments for", "Businesses"],
  wide = false,
}: {
  title: string;
  tagline?: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
  headline?: [string, string];
  /** No longer drawn; kept so existing callers still type-check. */
  backdrop?: boolean | undefined;
  wide?: boolean;
}) {
  return (
    <div className="marketing-type flex min-h-screen justify-center bg-ink sm:items-center sm:bg-canvas sm:px-6 sm:py-10 lg:py-14">
      <div className="relative flex w-full max-w-[1180px] flex-col overflow-hidden bg-ink shadow-[13px_11px_50px_0_rgb(13_38_51/0.55)] lg:min-h-[700px] lg:flex-row">
        {/* ── Photo panel ─────────────────────────────────────────────── */}
        {/* On wide screens the spread panel slides over this, so it leaves
            the flow and sits underneath. */}
        <aside
          className={cn(
            "@container relative h-[340px] shrink-0 overflow-hidden sm:h-[380px] lg:h-auto lg:w-[42%]",
            wide && "lg:absolute lg:inset-y-0 lg:left-0",
          )}
        >
          <img
            src={PANEL_PHOTO}
            alt=""
            className="absolute inset-0 size-full object-cover"
            draggable={false}
          />
          <span
            className="absolute inset-0 bg-[linear-gradient(180deg,rgb(9_42_54/0.55)_0%,rgb(9_42_54/0.1)_38%,rgb(9_42_54/0.15)_62%,rgb(9_42_54/0.85)_100%)]"
            aria-hidden
          />

          <Link
            to="/"
            className="absolute left-1/2 top-[28px] flex -translate-x-1/2 items-center gap-2"
            aria-label="ICOLINK home"
          >
            <LogoMark className="h-10" />
            <span className="text-[24px] font-normal leading-none tracking-tight text-white">
              Trio<span className="text-brand-soft">Pay</span>
            </span>
          </Link>

          <p
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-extrabold uppercase leading-[0.86] tracking-[-0.02em] text-white [text-shadow:0_4px_30px_rgb(9_42_54/0.45)]"
            aria-hidden
          >
            <span className="block text-[10.5cqw]">{headline[0]}</span>
            <span className="block text-[14.5cqw]">{headline[1]}</span>
          </p>

          <p className="absolute inset-x-0 bottom-[26px] text-center text-[11px] font-medium uppercase tracking-[0.24em] text-white/80">
            M-Pesa · Airtel Money · Cards
          </p>
        </aside>

        {/* ── Form panel ──────────────────────────────────────────────── */}
        <main
          className={cn(
            "relative flex flex-1 items-center overflow-hidden bg-[radial-gradient(120%_90%_at_0%_0%,#1d464f_0%,#092a36_55%,#071f28_100%)] px-6 py-12 sm:px-12 lg:px-16 lg:py-14",
            wide &&
              "auth-spread lg:ml-auto lg:w-full lg:flex-none lg:shadow-[-30px_0_60px_rgb(0_0_0/0.35)]",
          )}
        >
          <DottedWorld className="absolute left-1/2 top-1/2 w-[135%] max-w-none -translate-x-1/2 -translate-y-1/2 text-white/[0.09]" />

          {/* The spread panel covers the photo's logo, so it carries its own. */}
          {wide ? (
            <Link
              to="/"
              className="auth-spread-content absolute left-10 top-8 hidden items-center gap-2 lg:flex"
              aria-label="ICOLINK home"
            >
              <LogoMark className="h-8" />
              <span className="text-[20px] font-normal leading-none tracking-tight text-white">
                Trio<span className="text-brand-soft">Pay</span>
              </span>
            </Link>
          ) : null}

          <div
            className={cn(
              "relative mx-auto w-full",
              wide ? "auth-spread-content max-w-[540px] lg:max-w-[920px]" : "max-w-[400px]",
            )}
          >
            <h1 className="text-center text-[34px] font-semibold leading-tight text-white sm:text-[40px]">
              {title}
            </h1>
            {tagline ? (
              <p className="mt-2 text-center text-[18px] font-light text-white/60">{tagline}</p>
            ) : null}
            {subtitle ? (
              <p className="mt-3 text-pretty text-center text-[15px] leading-[24px] text-white/60">
                {subtitle}
              </p>
            ) : null}
            <div className={cn("space-y-6", wide ? "mt-8" : "mt-10")}>{children}</div>
            {footer ? (
              <div className="mt-6 text-center text-[13px] text-white/60">{footer}</div>
            ) : null}
          </div>
        </main>
      </div>
    </div>
  );
}

/** Error or hint under a field. */
export function FieldNote({
  error,
  hint,
}: {
  error?: string | undefined;
  hint?: string | undefined;
}) {
  if (error) return <span className="mt-1.5 block text-[13px] text-red-300">{error}</span>;
  if (hint) return <span className="mt-1.5 block text-[12px] text-white/45">{hint}</span>;
  return null;
}

/**
 * Auth form field: label row (with an optional action on the right, such as
 * "Forgot password?"), then an underline input. Password fields get a
 * show/hide toggle. The toggle is a sibling of the input rather than inside a
 * <label>, since a label may only contain the one control it labels.
 */
export function TextField({
  label,
  labelAction,
  hint,
  error,
  className,
  id,
  type,
  ...rest
}: {
  label: string;
  labelAction?: ReactNode;
  hint?: string;
  error?: string;
  className?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  const inputId = id ?? `field-${label.toLowerCase().replace(/\s+/g, "-")}`;
  const isPassword = type === "password";
  const [reveal, setReveal] = useState(false);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={inputId} className={authLabel}>
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative mt-1">
        <input
          id={inputId}
          type={isPassword && reveal ? "text" : type}
          className={cn(
            authInput(error),
            // Edge draws its own reveal eye inside password fields; hide it so
            // only the toggle below shows.
            isPassword && "pr-9 [&::-ms-clear]:hidden [&::-ms-reveal]:hidden",
            className,
          )}
          {...rest}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            aria-label={reveal ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 grid w-9 place-items-center text-white/50 transition-colors hover:text-white"
          >
            {reveal ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
          </button>
        ) : null}
      </div>
      <FieldNote error={error} hint={hint} />
    </div>
  );
}

/** The panel's main action: a green pill, centred, full width on phones. */
export function AuthButton({
  children,
  className,
  ...rest
}: { children: ReactNode; className?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "mx-auto flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(90deg,#1fc341_0%,#1aab39_100%)] px-10 text-center text-[13px] font-semibold uppercase tracking-[0.18em] text-white shadow-[0_12px_28px_rgb(31_195_65/0.35)] transition-[filter,transform,opacity]",
        "hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:brightness-100 sm:w-[280px]",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Google's four-colour "G". */
export function GoogleMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

/** "Or" rule, then the Google button. The backend has no Google OAuth yet, so
    the button says so instead of failing silently; wire it to the OAuth flow
    once it does. */
export function GoogleBlock({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <div className={className}>
      <div
        className="flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-white/40"
        aria-hidden
      >
        <span className="h-px flex-1 bg-white/15" />
        or
        <span className="h-px flex-1 bg-white/15" />
      </div>
      <button
        type="button"
        onClick={onClick}
        className="mx-auto mt-6 flex h-11 w-full items-center justify-center gap-2.5 border border-white/20 bg-white/5 text-[14px] font-medium text-white transition-colors hover:border-white/40 hover:bg-white/10 sm:w-[280px]"
      >
        <GoogleMark />
        Continue with Google
      </button>
    </div>
  );
}
