import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { ExportCsvButton, Pager } from "@/components/app/admin/AdminUi";
import { Button, IconButton } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Page } from "@/components/app/PageHeader";
import { StatusText } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import { toast } from "@/lib/actions";
import { adminApi, ApiError, type AdminPortfolioItem, type AdminPortfolioPayload } from "@/lib/api";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/admin/portfolio")({
  component: AdminPortfolioPage,
});

const CATEGORIES = ["Residential", "Business", "CCTV & Security", "Community"];

const STATUS_OPTIONS = [
  { value: "", label: "All items" },
  { value: "draft", label: "Drafts" },
  { value: "published", label: "Published" },
];

const CATEGORY_OPTIONS = [
  { value: "", label: "All categories" },
  ...CATEGORIES.map((category) => ({ value: category, label: category })),
];

const dateInput = (value: string | null) => (value ? value.slice(0, 10) : "");

const columns: Column<AdminPortfolioItem>[] = [
  {
    key: "title",
    header: "Project",
    cell: (row) => (
      <div className="flex items-center gap-[12px]">
        {row.image_url ? (
          <img
            src={row.image_url}
            alt=""
            className="size-[42px] shrink-0 rounded-[5px] border border-dash-line object-cover"
          />
        ) : (
          <span className="grid size-[42px] shrink-0 place-items-center rounded-[5px] bg-dash-row text-[11px] text-dash-muted">
            No image
          </span>
        )}
        <div className="min-w-0">
          <span className="block truncate font-medium text-dash-text">{row.title}</span>
          <span className="block truncate text-[12px] text-dash-muted">/{row.slug}</span>
        </div>
      </div>
    ),
  },
  {
    key: "category",
    header: "Category",
    cell: (row) => <span className="text-dash-muted">{row.category}</span>,
  },
  {
    key: "description",
    header: "Description",
    cell: (row) => (
      <span className="line-clamp-2 block max-w-[320px] text-[13px] text-dash-muted">
        {row.description}
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <StatusText status={row.status.toUpperCase()} />,
  },
  {
    key: "uploaded",
    header: "Uploaded",
    cell: (row) => (
      <span className="whitespace-nowrap text-dash-muted">
        {row.uploaded_at ? shortDate(row.uploaded_at) : "—"}
      </span>
    ),
  },
  {
    key: "author",
    header: "Author",
    cell: (row) => <span className="text-dash-muted">{row.author_name ?? "—"}</span>,
  },
];

function AdminPortfolioPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({
    status: "",
    category: "",
  });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPortfolioItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "portfolio", query, filters["status"], filters["category"], page],
    queryFn: () =>
      adminApi.portfolioItems({
        search: query,
        status: filters["status"] ?? "",
        category: filters["category"] ?? "",
        page,
      }),
  });
  const { data: overview } = useQuery({
    queryKey: ["admin", "overview", 30],
    queryFn: () => adminApi.overview(30),
  });

  const rows = data?.data ?? [];
  const content = overview?.content;
  const drafts = content ? content.portfolio_items - content.published_portfolio_items : 0;

  const removeItem = async (item: AdminPortfolioItem) => {
    if (!window.confirm(`Delete portfolio item "${item.title}"?`)) return;
    setBusyId(item.id);
    try {
      await adminApi.deletePortfolioItem(item.id);
      toast.success("Portfolio item deleted.");
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete portfolio item.");
    } finally {
      setBusyId(null);
    }
  };

  const saveItem = async (values: Record<string, string>, id: string | null) => {
    const payload: AdminPortfolioPayload = {
      title: values["title"]?.trim() ?? "",
      category: values["category"]?.trim() || "General",
      description: values["description"] ?? "",
      image_url: values["image_url"]?.trim() || null,
      status: values["status"] === "published" ? "published" : "draft",
      uploaded_at: values["uploaded_at"] || null,
    };
    try {
      const res = id
        ? await adminApi.updatePortfolioItem(id, payload)
        : await adminApi.createPortfolioItem(payload);
      toast.success(`Portfolio item "${res.data.title}" saved.`);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not save portfolio item.");
    }
  };

  const initialValues: Record<string, string> = editing
    ? {
        title: editing.title,
        category: editing.category,
        description: editing.description,
        image_url: editing.image_url ?? "",
        status: editing.status,
        uploaded_at: dateInput(editing.uploaded_at),
      }
    : {
        title: "",
        category: "Residential",
        description: "",
        image_url: "",
        status: "draft",
        uploaded_at: "",
      };

  return (
    <Page
      title="Portfolio"
      count={data?.meta.total ?? 0}
      help="Showcase completed installations and projects on the ICOLINK website."
      filters={
        <>
          <FilterMenu
            fields={[
              { id: "status", label: "Status", options: STATUS_OPTIONS },
              { id: "category", label: "Category", options: CATEGORY_OPTIONS },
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
            placeholder="Search title, category or description"
          />
        </>
      }
      actions={
        <>
          <ExportCsvButton
            filename="portfolio.csv"
            headers={["Title", "Slug", "Category", "Status", "Image URL", "Uploaded", "Author"]}
            fetchPage={(p, perPage) =>
              adminApi.portfolioItems({
                search: query,
                status: filters["status"] ?? "",
                category: filters["category"] ?? "",
                page: p,
                per_page: perPage,
              })
            }
            toRow={(row) => [
              row.title,
              row.slug,
              row.category,
              row.status,
              row.image_url ?? "",
              row.uploaded_at ?? "",
              row.author_name ?? "",
            ]}
          />
          <Button
            icon={Plus}
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            New project
          </Button>
        </>
      }
    >
      {content ? (
        <div className="grid gap-[14px] sm:grid-cols-3">
          <div className="rounded-[8px] border border-dash-line bg-white px-[16px] py-[14px]">
            <p className="text-[13px] text-dash-muted">Total projects</p>
            <p className="numeric mt-[6px] text-[20px] font-semibold text-dash-text">
              {content.portfolio_items.toLocaleString("en-KE")}
            </p>
          </div>
          <div className="rounded-[8px] border border-dash-line bg-white px-[16px] py-[14px]">
            <p className="text-[13px] text-dash-muted">Published</p>
            <p className="numeric mt-[6px] text-[20px] font-semibold text-dash-green">
              {content.published_portfolio_items.toLocaleString("en-KE")}
            </p>
          </div>
          <div className="rounded-[8px] border border-dash-line bg-white px-[16px] py-[14px]">
            <p className="text-[13px] text-dash-muted">Drafts</p>
            <p className="numeric mt-[6px] text-[20px] font-semibold text-dash-amber">
              {drafts.toLocaleString("en-KE")}
            </p>
          </div>
        </div>
      ) : null}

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
                  title={`Edit ${row.title}`}
                  disabled={busyId === row.id}
                  onClick={() => {
                    setEditing(row);
                    setDialogOpen(true);
                  }}
                />
                <IconButton
                  icon={Trash2}
                  title={`Delete ${row.title}`}
                  disabled={busyId === row.id}
                  onClick={() => void removeItem(row)}
                  className="text-dash-red hover:bg-dash-red/10"
                />
              </div>
            ),
          },
        ]}
        rows={rows}
        loading={isLoading}
        emptyTitle={error ? "Could not load portfolio" : "No portfolio items yet"}
        emptyDescription={
          error
            ? "Check the API is reachable, then reload."
            : "Add a completed project or try a different search."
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
              New project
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
          title={editing ? "Edit portfolio project" : "New portfolio project"}
          description={
            editing
              ? "Update this project. Changing the title updates its slug."
              : "Add a completed installation. Drafts stay hidden until published."
          }
          submitLabel={editing ? "Save changes" : "Create project"}
          initialValues={initialValues}
          uploadImage={async (file) => (await adminApi.uploadImage(file)).data.url}
          fields={[
            { id: "title", label: "Project title", placeholder: "Fiber installation in Nakuru" },
            {
              id: "category",
              label: "Category",
              placeholder: "Residential",
              hint: `Suggested: ${CATEGORIES.join(", ")}`,
            },
            {
              id: "status",
              label: "Status",
              options: [
                { value: "draft", label: "Draft" },
                { value: "published", label: "Published" },
              ],
            },
            {
              id: "uploaded_at",
              label: "Project date",
              type: "date",
              required: false,
              hint: "Defaults to today when left blank.",
            },
            {
              id: "image_url",
              label: "Project image",
              type: "image",
              required: false,
              placeholder: "https://example.com/project.jpg",
              hint: "Paste an image URL or upload a file.",
            },
            {
              id: "description",
              label: "Description",
              type: "textarea",
              rows: 5,
              placeholder: "Describe the installation, location and outcome…",
              hint: "At least 10 characters.",
            },
          ]}
          onSubmit={(values) => {
            if ((values["description"] ?? "").trim().length < 10) {
              toast.error("Description must be at least 10 characters.");
              return false;
            }
            void saveItem(values, editing?.id ?? null);
            return true;
          }}
        />
      ) : null}
    </Page>
  );
}
