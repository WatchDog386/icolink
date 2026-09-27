import { createFileRoute } from "@tanstack/react-router";
import { Check, Minus } from "lucide-react";
import { PERMISSIONS, ROLES } from "@/components/app/live/settings";
import { sectionTitleCls, Tile, useLiveQuery } from "@/components/app/live/ui";
import { liveApi } from "@/lib/live-api";

export const Route = createFileRoute("/v2/settings/roles")({
  head: () => ({ meta: [{ title: "Roles — Settings — TrioPay" }] }),
  component: RolesSettings,
});

function RolesSettings() {
  const team = useLiveQuery(["team"], () => liveApi.team());
  const members = (role: string) => team.data?.data.filter((m) => m.role === role).length ?? 0;

  return (
    <>
      <Tile className="overflow-hidden">
        <div className="border-b border-lv-line px-[20px] py-[14px]">
          <h2 className={sectionTitleCls}>Roles</h2>
          <p className="mt-[2px] text-[13px] text-lv-muted">
            Give each person the least access they need to do their job.
          </p>
        </div>
        <ul>
          {ROLES.map((r) => (
            <li
              key={r.value}
              className="flex items-start justify-between gap-[16px] border-b border-lv-line px-[20px] py-[12px] last:border-0"
            >
              <span className="min-w-0">
                <span className="block text-[14px] font-medium text-lv-text">{r.label}</span>
                <span className="block text-[13px] text-lv-muted">{r.description}</span>
              </span>
              <span className="numeric shrink-0 text-[13px] text-lv-muted">
                {members(r.value)} {members(r.value) === 1 ? "member" : "members"}
              </span>
            </li>
          ))}
        </ul>
      </Tile>

      <Tile className="overflow-hidden">
        <div className="border-b border-lv-line px-[20px] py-[14px]">
          <h2 className={sectionTitleCls}>What each role can do</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-lv-line">
                <th scope="col" className="px-[20px] py-[10px] text-left font-medium text-lv-muted">
                  Permission
                </th>
                {ROLES.map((r) => (
                  <th
                    key={r.value}
                    scope="col"
                    className="px-[10px] py-[10px] text-center font-medium text-lv-muted"
                  >
                    {r.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((p) => (
                <tr key={p.label} className="border-b border-lv-line last:border-0">
                  <th
                    scope="row"
                    className="px-[20px] py-[10px] text-left font-normal text-lv-body"
                  >
                    {p.label}
                  </th>
                  {ROLES.map((r) => (
                    <td key={r.value} className="px-[10px] py-[10px] text-center">
                      {p.roles.includes(r.value) ? (
                        <Check size={16} className="mx-auto text-lv-green" aria-label="Allowed" />
                      ) : (
                        <Minus
                          size={16}
                          className="mx-auto text-lv-faint"
                          aria-label="Not allowed"
                        />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tile>
    </>
  );
}
