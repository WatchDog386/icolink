import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { cn } from "@/lib/utils";

/**
 * Six-digit code entry for the 2FA step-up.
 *
 * `onComplete` fires as soon as the sixth digit lands so the common case
 * needs no button press. Wraps the project's existing input-otp primitive,
 * which already handles paste, backspace and arrow navigation.
 *
 * `tone` exists because this renders on two very different surfaces: the ink
 * navy auth screen, and a white card in Settings. The dark tone follows
 * dashboard.paystack.com's MFA page: six 40px boxes, 8px corners, 16px apart.
 */
export function OtpInput({
  value,
  onChange,
  onComplete,
  disabled,
  invalid,
  tone = "light",
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  tone?: "light" | "dark";
  autoFocus?: boolean;
}) {
  const dark = tone === "dark";

  return (
    <InputOTP
      maxLength={6}
      value={value}
      onChange={onChange}
      {...(onComplete ? { onComplete } : {})}
      {...(disabled ? { disabled } : {})}
      {...(autoFocus ? { autoFocus } : {})}
      inputMode="numeric"
      pattern="[0-9]*"
      aria-label="Six-digit authentication code"
      containerClassName="justify-center"
    >
      {/* Pixel sizes on the dark tone: the root font size is 14px, so rem
          utilities would come out at 87.5% of Paystack's measurements. */}
      <InputOTPGroup className={dark ? "gap-[16px]" : "gap-2"}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <InputOTPSlot
            key={i}
            index={i}
            className={cn(
              "border font-medium tabular-nums transition-colors",
              dark
                ? // The slot's caret is bg-foreground (dark grey) — invisible on ink.
                  "size-[40px] rounded-lg border-white/20 bg-transparent text-[16px] text-white shadow-none ring-brand first:rounded-l-lg last:rounded-r-lg [&_.animate-caret-blink]:bg-white"
                : "size-12 rounded-xl border-gray-300 bg-white text-lg text-gray-900 first:rounded-l-xl last:rounded-r-xl",
              invalid && (dark ? "border-red-400/70" : "border-red-400"),
            )}
          />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}
