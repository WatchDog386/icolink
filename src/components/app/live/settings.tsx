import type { LucideIcon } from "lucide-react";
import {
  Bell,
  CircleArrowDown,
  CreditCard,
  KeyRound,
  Mail,
  ShieldCheck,
  SlidersHorizontal,
  User,
  UsersRound,
} from "lucide-react";

/** Settings sections in the order of dashboard.paystack.com/v2/settings. */
export interface SettingsLink {
  to: string;
  /** Lights the link up for every page under it. */
  match?: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const SETTINGS_GROUPS: { label: string; links: SettingsLink[] }[] = [
  {
    label: "Account",
    links: [
      {
        to: "/v2/settings/profile",
        label: "Profile",
        description: "Your name and email, and your business's details.",
        icon: User,
      },
      {
        to: "/v2/settings/authentication",
        label: "Authentication",
        description: "Password and two-factor authentication.",
        icon: KeyRound,
      },
      {
        to: "/v2/settings/contact",
        label: "Contact",
        description: "Where we send dispute notices and what customers see.",
        icon: Mail,
      },
      {
        to: "/v2/settings/notifications",
        label: "Notifications",
        description: "Emails for you and receipts for your customers.",
        icon: Bell,
      },
    ],
  },
  {
    label: "Business",
    links: [
      {
        to: "/v2/settings/payments/collections",
        match: "/v2/settings/payments",
        label: "Payments",
        description: "Payment channels, currencies and who pays fees.",
        icon: CreditCard,
      },
      {
        to: "/v2/settings/payouts",
        label: "Payouts",
        description: "Where your money goes and how often.",
        icon: CircleArrowDown,
      },
      {
        to: "/v2/settings/system",
        label: "System",
        description: "Time zone, formats and session preferences.",
        icon: SlidersHorizontal,
      },
    ],
  },
  {
    label: "Team",
    links: [
      {
        to: "/v2/settings/team",
        label: "Team members",
        description: "Invite colleagues to this business.",
        icon: UsersRound,
      },
      {
        to: "/v2/settings/roles",
        label: "Roles",
        description: "What each role can see and do.",
        icon: ShieldCheck,
      },
    ],
  },
];

/**
 * Built-in roles. The API stores a role on each user; these describe what
 * each one is for.
 */
export const ROLES = [
  {
    value: "admin",
    label: "Admin",
    description: "Full access, including team, payouts and settings.",
  },
  {
    value: "operations",
    label: "Operations",
    description: "Runs day-to-day money: refunds, disputes, transfers.",
  },
  {
    value: "support",
    label: "Customer support",
    description: "Looks up payments and customers, issues refunds.",
  },
  {
    value: "developer",
    label: "Developer",
    description: "Manages API keys and webhooks; views transactions.",
  },
  {
    value: "viewer",
    label: "Viewer",
    description: "Read-only access to transactions and reports.",
  },
] as const;

export const roleLabel = (role: string) =>
  ROLES.find((r) => r.value === role)?.label ?? role.charAt(0).toUpperCase() + role.slice(1);

export const PERMISSIONS: { label: string; roles: string[] }[] = [
  {
    label: "View transactions and customers",
    roles: ["admin", "operations", "support", "developer", "viewer"],
  },
  { label: "Issue refunds", roles: ["admin", "operations", "support"] },
  { label: "Respond to disputes", roles: ["admin", "operations", "support"] },
  { label: "Send transfers", roles: ["admin", "operations"] },
  { label: "Change payout accounts", roles: ["admin"] },
  { label: "Manage API keys and webhooks", roles: ["admin", "developer"] },
  { label: "Manage team and roles", roles: ["admin"] },
  { label: "Change business settings", roles: ["admin"] },
];
