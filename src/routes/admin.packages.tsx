import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { ExportCsvButton, kes, Pager } from "@/components/app/admin/AdminUi";
import { Button, IconButton } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Page } from "@/components/app/PageHeader";
import { StatusText } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import { toast } from "@/lib/actions";
import {
  adminApi,
  ApiError,
  type AdminInternetPackage,
  type AdminInternetPackagePayload,
} from "@/lib/api";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/admin/packages")({
  component: AdminPackagesPage,
});

const LOCATIONS = ["Nyahururu", "Ol Kalou", "Ma4", "Maralal"];

const STATUS_OPTIONS = [
  { value: "", label: "All packages" },
  { value: "draft", label: "Drafts" },
  { value: "published", label: "Published" },
];

const LOCATION_OPTIONS = [
  { value: "", label: "All locations" },
  ...LOCATIONS.map((location) => ({ value: location, label: location })),
];

const lines = (value: string | undefined) =>
  (value ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const columns: Column<AdminInternetPackage>[] = [
  {
    key: "name",
    header: "Package",
    cell: (row) => (
      <>
        <span className="block font-medium text-dash-text">{row.name}</span>
        <span className="block text-[12px] text-dash-muted">{row.speed_mbps} Mbps</span>
      </>
    ),
  },
  {
    key: "location",
    header: "Location",
    cell: (row) => <span className="text-dash-muted">{row.location}</span>,
  },
  {
    key: "price",
    header: "Price",
    align: "right",
    cell: (row) => <span className="numeric whitespace-nowrap">KES {kes(row.price)}</span>,
  },
  {
    key: "ideal_for",
    header: "Ideal for",
    cell: (row) => <span className="text-dash-muted">{row.ideal_for ?? "—"}</span>,
  },
  {
    key: "popular",
    header: "Popular",
    cell: (row) => <span className="text-dash-muted">{row.popular ? "Yes" : "No"}</span>,
  },
  {
    key: "sort_order",
    header: "Order",
    align: "right",
    cell: (row) => <span className="numeric text-dash-muted">{row.sort_order}</span>,
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <StatusText status={row.status.toUpperCase()} />,
  },
  {
    key: "updated",
    header: "Updated",
    cell: (row) => (
      <span className="whitespace-nowrap text-dash-muted">
        {row.updated_at ? shortDate(row.updated_at) : "—"}
      </span>
    ),
  },
];

function AdminPackagesPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({
    status: "",
    location: "",
  });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminInternetPackage | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "packages", query, filters["status"], filters["location"], page],
    queryFn: () =>
      adminApi.packages({
        search: query,
        status: filters["status"] ?? "",
        location: filters["location"] ?? "",
        page,
      }),
  });

  const rows = data?.data ?? [];

  const removePackage = async (pkg: AdminInternetPackage) => {
    if (!window.confirm(`Delete package "${pkg.name}" in ${pkg.location}?`)) return;
    setBusyId(pkg.id);
    try {
      await adminApi.deletePackage(pkg.id);
      toast.success("Package deleted.");
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete package.");
    } finally {
      setBusyId(null);
    }
  };

  const savePackage = async (values: Record<string, string>, id: string | null) => {
    const priceKes = Number(values["price_kes"]);
    if (!Number.isFinite(priceKes) || priceKes < 0) {
      toast.error("Enter a valid price.");
      return;
    }
    const payload: AdminInternetPackagePayload = {
      location: values["location"]?.trim() ?? "",
      name: values["name"]?.trim() ?? "",
      speed_mbps: Number(values["speed_mbps"]),
      price: Math.round(priceKes * 100),
      ideal_for: values["ideal_for"]?.trim() || null,
      features: lines(values["features"]),
      excluded_features: lines(values["excluded_features"]),
      popular: values["popular"] === "true",
      sort_order: Number(values["sort_order"]) || 0,
      status: values["status"] === "published" ? "published" : "draft",
    };
    try {
      const res = id
        ? await adminApi.updatePackage(id, payload)
        : await adminApi.createPackage(payload);
      toast.success(`Package "${res.data.name}" saved.`);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not save package.");
    }
  };

  const initialValues: Record<string, string> = editing
    ? {
        location: editing.location,
        name: editing.name,
        speed_mbps: String(editing.speed_mbps),
        price_kes: String(editing.price / 100),
        ideal_for: editing.ideal_for ?? "",
        features: editing.features.join("\n"),
        excluded_features: editing.excluded_features.join("\n"),
        popular: String(editing.popular),
        sort_order: String(editing.sort_order),
        status: editing.status,
      }
    : {
        location: LOCATIONS[0] ?? "Nyahururu",
        name: "",
        speed_mbps: "",
        price_kes: "",
        ideal_for: "",
        features: "",
        excluded_features: "",
        popular: "false",
        sort_order: "0",
        status: "draft",
      };

  return (
    <Page
      title="Internet packages"
      count={data?.meta.total ?? 0}
      help="Manage the internet packages shown on the public website."
      filters={
        <>
          <FilterMenu
            fields={[
              { id: "status", label: "Status", options: STATUS_OPTIONS },
              { id: "location", label: "Location", options: LOCATION_OPTIONS },
            ]}
            values={filters}
            onApply={(next) => {
              setFilters(next);
              setPage(1);
            }}
          />
          <ToolbarDivider />
          <SearchField
            value={query}
            onChange={(v) => {
              setQuery(v);
              setPage(1);
            }}
            placeholder="Search package, location or ideal for"
          />
        </>
      }
      actions={
        <>
          <ExportCsvButton
            filename="internet-packages.csv"
            headers={[
              "Location",
              "Name",
              "Speed (Mbps)",
              "Price (KES)",
              "Ideal for",
              "Popular",
              "Sort order",
              "Status",
              "Updated",
            ]}
            fetchPage={(p, perPage) =>
              adminApi.packages({
                search: query,
                status: filters["status"] ?? "",
                location: filters["location"] ?? "",
                page: p,
                per_page: perPage,
              })
            }
            toRow={(row) => [
              row.location,
              row.name,
              row.speed_mbps,
              row.price / 100,
              row.ideal_for ?? "",
              row.popular ? "Yes" : "No",
              row.sort_order,
              row.status,
              row.updated_at ?? "",
            ]}
          />
          <Button
            icon={Plus}
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            New package
          </Button>
        </>
      }
    >
      <DataTable
        columns={[
          ...columns,
          {
            key: "actions",
            header: "",
            align: "right",
            cell: (row) => (
              <div className="flex justify-end gap-[4px]">
                <IconButton
                  icon={Pencil}
                  title={`Edit ${row.name}`}
                  disabled={busyId === row.id}
                  onClick={() => {
                    setEditing(row);
                    setDialogOpen(true);
                  }}
                />
                <IconButton
                  icon={Trash2}
                  title={`Delete ${row.name}`}
                  disabled={busyId === row.id}
                  onClick={() => void removePackage(row)}
                  className="text-dash-red hover:bg-dash-red/10"
                />
              </div>
            ),
          },
        ]}
        rows={rows}
        loading={isLoading}
        emptyTitle={error ? "Could not load packages" : "No packages yet"}
        emptyDescription={
          error
            ? "Check the API is reachable, then reload."
            : "Create a package or try a different search."
        }
        emptyAction={
          !error ? (
            <Button
              icon={Plus}
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              New package
            </Button>
          ) : undefined
        }
      />
      <Pager meta={data?.meta} page={page} onPage={setPage} />

      {dialogOpen ? (
        <NewItemDialog
          key={editing?.id ?? "new"}
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setEditing(null);
          }}
          title={editing ? "Edit internet package" : "New internet package"}
          description={
            editing
              ? "Update the package details shown on the website."
              : "Create a package for a service location."
          }
          submitLabel={editing ? "Save changes" : "Create package"}
          initialValues={initialValues}
          fields={[
            {
              id: "location",
              label: "Location",
              options: LOCATIONS.map((location) => ({ value: location, label: location })),
            },
            { id: "name", label: "Package name", placeholder: "Standard" },
            {
              id: "speed_mbps",
              label: "Speed (Mbps)",
              type: "number",
              placeholder: "20",
            },
            {
              id: "price_kes",
              label: "Monthly price (KES)",
              type: "number",
              placeholder: "2500",
            },
            {
              id: "ideal_for",
              label: "Ideal for",
              required: false,
              placeholder: "Best value",
            },
            {
              id: "features",
              label: "Included features",
              type: "textarea",
              rows: 4,
              required: false,
              hint: "One feature per line.",
            },
            {
              id: "excluded_features",
              label: "Excluded features",
              type: "textarea",
              rows: 3,
              required: false,
              hint: "One feature per line.",
            },
            {
              id: "popular",
              label: "Popular",
              options: [
                { value: "false", label: "No" },
                { value: "true", label: "Yes" },
              ],
            },
            {
              id: "sort_order",
              label: "Sort order",
              type: "number",
              placeholder: "0",
            },
            {
              id: "status",
              label: "Status",
              options: [
                { value: "draft", label: "Draft" },
                { value: "published", label: "Published" },
              ],
            },
          ]}
          onSubmit={(values) => {
            if (!Number.isFinite(Number(values["speed_mbps"])) || Number(values["speed_mbps"]) < 1) {
              toast.error("Enter a valid speed in Mbps.");
              return false;
            }
            void savePackage(values, editing?.id ?? null);
            return true;
          }}
        />
      ) : null}
    </Page>
  );
}
