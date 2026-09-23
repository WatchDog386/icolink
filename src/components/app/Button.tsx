import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

/**
 * The one dashboard button. Before this existed every page shipped its own
 * copy-pasted `newButton()` factory, which is why Export buttons rendered a
 * `Plus` icon and four different greens competed for "primary".
 *
 * Styled after dashboard.paystack.com: a flat green primary ("+ New Page",
 * "Export CSV"), a light grey secondary ("Save Changes", "View past payouts"),
 * 4px corners. Pixel sizes, because the root font size is 14px.
 *
 * variant — primary (green) · secondary (grey) · outline · ghost · danger
 * size    — sm (30px) · md (36px) · lg (40px)
 */
export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-dash-action text-white hover:bg-dash-action-hover focus-visible:ring-dash-action",
  secondary:
    "border border-dash-line bg-[#f7f7f7] text-dash-text hover:bg-[#efefef] focus-visible:ring-gray-400",
  outline:
    "border border-[#dedede] bg-white text-dash-text hover:border-[#cfcfcf] hover:bg-[#fafafa] focus-visible:ring-gray-400",
  ghost: "text-dash-text hover:bg-[#f3f3f3] focus-visible:ring-gray-400",
  danger: "bg-dash-red text-white hover:bg-[#e04545] focus-visible:ring-dash-red",
};

const SIZE: Record<ButtonSize, string> = {
  sm: "h-[30px] px-[12px] text-[13px] gap-[6px]",
  md: "h-[36px] px-[16px] text-[14px] gap-[6px]",
  lg: "h-[40px] px-[20px] text-[14px] gap-[8px]",
};

const ICON_SIZE: Record<ButtonSize, number> = { sm: 14, md: 15, lg: 16 };

const BASE =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-[4px] font-medium " +
  "transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 " +
  "disabled:pointer-events-none disabled:opacity-50";

export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(BASE, VARIANT[variant], SIZE[size], className);
}

interface ButtonBaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Leading icon. Sized automatically to match the button size. */
  icon?: LucideIcon;
  /** Trailing icon, e.g. a chevron on a menu trigger. */
  iconRight?: LucideIcon;
  children?: ReactNode;
  className?: string;
}

export function Button({
  variant = "primary",
  size = "md",
  icon: Icon,
  iconRight: IconRight,
  className,
  children,
  ...rest
}: ButtonBaseProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={buttonClass(variant, size, className)} {...rest}>
      {Icon ? <Icon size={ICON_SIZE[size]} strokeWidth={2} aria-hidden /> : null}
      {children}
      {IconRight ? <IconRight size={ICON_SIZE[size]} strokeWidth={2} aria-hidden /> : null}
    </button>
  );
}

/** Same visual language as {@link Button}, but navigates. */
export function ButtonLink({
  variant = "primary",
  size = "md",
  icon: Icon,
  iconRight: IconRight,
  className,
  children,
  to,
  params,
}: ButtonBaseProps & {
  to: string;
  params?: Record<string, string>;
}) {
  return (
    <Link to={to} {...(params ? { params } : {})} className={buttonClass(variant, size, className)}>
      {Icon ? <Icon size={ICON_SIZE[size]} strokeWidth={2} aria-hidden /> : null}
      {children}
      {IconRight ? <IconRight size={ICON_SIZE[size]} strokeWidth={2} aria-hidden /> : null}
    </Link>
  );
}

/**
 * Compact square icon-only button for table rows and toolbars.
 * Always pass a `title` — it is the only label a screen reader gets.
 */
export function IconButton({
  icon: Icon,
  title,
  variant = "ghost",
  className,
  ...rest
}: {
  icon: LucideIcon;
  title: string;
  variant?: ButtonVariant;
  className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      className={cn(
        BASE,
        VARIANT[variant],
        "size-[32px] p-0 focus-visible:ring-offset-1",
        className,
      )}
      {...rest}
    >
      <Icon size={15} strokeWidth={2} aria-hidden />
    </button>
  );
}
