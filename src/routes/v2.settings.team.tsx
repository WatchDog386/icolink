import { createFileRoute } from "@tanstack/react-router";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { ROLES, roleLabel } from "@/components/app/live/settings";
import {
  EmptyNote,
  FormDialog,
  LiveButton,
  LiveTable,
  StatusBadge,
  sectionTitleCls,
  Tile,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { useAuth } from "@/lib/auth";
import { liveApi, type TeamMember } from "@/lib/live-api";
import { toast } from "@/lib/actions";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/v2/settings/team")({
  head: () => ({ meta: [{ title: "Team — Settings — ICOLINK" }] }),
  component: TeamSettings,
});

function TeamSettings() {
  const { user } = useAuth();
  const [inviting, setInviting] = useState(false);
  const team = useLiveQuery(["team"], () => liveApi.team());

  const columns: LiveColumn<TeamMember>[] = [
    {
      key: "name",
      header: "Member",
      cell: (m) => (
        <span className="block min-w-0">
          <span className="block truncate font-medium text-lv-text">
            {m.name}
            {m.you ? <span className="font-normal text-lv-muted"> (you)</span> : null}
          </span>
          <span className="block truncate text-[12px] text-lv-muted">{m.email}</span>
        </span>
      ),
    },
    { key: "role", header: "Role", cell: (m) => roleLabel(m.role) },
    {
      key: "2fa",
      header: "Two-factor",
      cell: (m) => (
        <StatusBadge
          status={m.two_factor_enabled ? "enabled" : "disabled"}
          label={m.two_factor_enabled ? "On" : "Off"}
        />
      ),
      wide: true,
    },
    {
      key: "joined",
      header: "Joined",
      align: "right",
      cell: (m) => <span className="text-lv-muted">{m.joined ? shortDate(m.joined) : "—"}</span>,
    },
  ];

  return (
    <>
      <Tile className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-[12px] border-b border-lv-line px-[20px] py-[14px]">
          <div>
            <h2 className={sectionTitleCls}>Team members</h2>
            <p className="mt-[2px] text-[13px] text-lv-muted">
              Everyone who can sign in to {user?.merchant?.trading_name ?? "this business"}.
            </p>
          </div>
          <LiveButton variant="primary" icon={UserPlus} onClick={() => setInviting(true)}>
            Invite member
          </LiveButton>
        </div>
        <LiveTable
          columns={columns}
          rows={team.data?.data}
          rowKey={(m) => String(m.id)}
          loading={team.isLoading}
          error={team.error}
          onRetry={() => void team.refetch()}
          empty={
            <EmptyNote compact title="No team members">
              People who can sign in to this business appear here.
            </EmptyNote>
          }
        />
      </Tile>

      <FormDialog
        open={inviting}
        onOpenChange={setInviting}
        title="Invite a team member"
        description="Send us their details and our team will add them to this business with the role you choose."
        fields={[
          { id: "name", label: "Full name", placeholder: "Brian Otieno" },
          {
            id: "email",
            label: "Work email",
            type: "email",
            placeholder: "brian@yourbusiness.co.ke",
          },
          {
            id: "role",
            label: "Role",
            type: "select",
            options: ROLES.map((r) => ({ value: r.value, label: `${r.label} — ${r.description}` })),
          },
        ]}
        initial={{ role: "support" }}
        submitLabel="Email request"
        onSubmit={(v) => {
          const business = user?.merchant?.trading_name ?? "our business";
          const subject = `Add a team member to ${business} (${user?.merchant?.id ?? ""})`;
          const body = [
            `Please add this person to ${business}:`,
            "",
            `Name: ${v["name"]}`,
            `Email: ${v["email"]}`,
            `Role: ${roleLabel(v["role"] ?? "support")}`,
            "",
            `Requested by ${user?.name ?? ""} <${user?.email ?? ""}>`,
          ].join("\n");
          window.location.href = `mailto:icolinktechnologies@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
          toast.success(
            "Your email app is open with the request. Send it and we'll take it from there.",
          );
        }}
      />
    </>
  );
}
