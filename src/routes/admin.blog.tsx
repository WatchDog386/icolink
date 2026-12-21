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
import { adminApi, ApiError, type AdminBlogPost, type AdminBlogPostPayload } from "@/lib/api";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/admin/blog")({
  component: AdminBlogPage,
});

const CATEGORIES = [
  "Connectivity tips",
  "CCTV & security",
  "Internet basics",
  "Community news",
  "Company news",
];

const STATUS_OPTIONS = [
  { value: "", label: "All posts" },
  { value: "draft", label: "Drafts" },
  { value: "published", label: "Published" },
];

const CATEGORY_OPTIONS = [
  { value: "", label: "All categories" },
  ...CATEGORIES.map((category) => ({ value: category, label: category })),
];

const dateInput = (value: string | null) => (value ? value.slice(0, 10) : "");

const columns: Column<AdminBlogPost>[] = [
  {
    key: "title",
    header: "Title",
    cell: (row) => (
      <>
        <span className="block font-medium text-dash-text">{row.title}</span>
        <span className="block text-[12px] text-dash-muted">/{row.slug}</span>
      </>
    ),
  },
  {
    key: "category",
    header: "Category",
    cell: (row) => <span className="text-dash-muted">{row.category}</span>,
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <StatusText status={row.status.toUpperCase()} />,
  },
  {
    key: "author",
    header: "Author",
    cell: (row) => (
      <span className="text-dash-muted">{row.author_name ?? row.author_email ?? "—"}</span>
    ),
  },
  {
    key: "published",
    header: "Published",
    cell: (row) => (
      <span className="whitespace-nowrap text-dash-muted">
        {row.published_at ? shortDate(row.published_at) : "—"}
      </span>
    ),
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

function AdminBlogPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({
    status: "",
    category: "",
  });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminBlogPost | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "blog", query, filters["status"], filters["category"], page],
    queryFn: () =>
      adminApi.blogPosts({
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
  const drafts = content ? content.blog_posts - content.published_blog_posts : 0;

  const removePost = async (post: AdminBlogPost) => {
    if (!window.confirm(`Delete blog post "${post.title}"?`)) return;
    setBusyId(post.id);
    try {
      await adminApi.deleteBlogPost(post.id);
      toast.success("Blog post deleted.");
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete blog post.");
    } finally {
      setBusyId(null);
    }
  };

  const savePost = async (values: Record<string, string>, id: string | null) => {
    const payload: AdminBlogPostPayload = {
      title: values["title"]?.trim() ?? "",
      category: values["category"]?.trim() || "General",
      content: values["content"] ?? "",
      status: values["status"] === "published" ? "published" : "draft",
      excerpt: values["excerpt"]?.trim() || null,
      image_url: values["image_url"]?.trim() || null,
      published_at: values["published_at"] || null,
    };
    try {
      const res = id
        ? await adminApi.updateBlogPost(id, payload)
        : await adminApi.createBlogPost(payload);
      toast.success(`Blog post "${res.data.title}" saved.`);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not save blog post.");
    }
  };

  const initialValues: Record<string, string> = editing
    ? {
        title: editing.title,
        category: editing.category,
        image_url: editing.image_url ?? "",
        status: editing.status,
        published_at: dateInput(editing.published_at),
        excerpt: editing.excerpt ?? "",
        content: editing.content,
      }
    : {
        title: "",
        category: "Internet basics",
        image_url: "",
        status: "draft",
        published_at: "",
        excerpt: "",
        content: "",
      };

  return (
    <Page
      title="Blog posts"
      count={data?.meta.total ?? 0}
      help="Write, publish and manage articles for the ICOLINK blog."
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
            placeholder="Search title, slug or content"
          />
        </>
      }
      actions={
        <>
          <ExportCsvButton
            filename="blog-posts.csv"
            headers={["Title", "Slug", "Category", "Status", "Author", "Published", "Updated"]}
            fetchPage={(p, perPage) =>
              adminApi.blogPosts({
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
              row.author_name ?? "",
              row.published_at ?? "",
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
            New post
          </Button>
        </>
      }
    >
      {content ? (
        <div className="grid gap-[14px] sm:grid-cols-3">
          <div className="rounded-[8px] border border-dash-line bg-white px-[16px] py-[14px]">
            <p className="text-[13px] text-dash-muted">Total posts</p>
            <p className="numeric mt-[6px] text-[20px] font-semibold text-dash-text">
              {content.blog_posts.toLocaleString("en-KE")}
            </p>
          </div>
          <div className="rounded-[8px] border border-dash-line bg-white px-[16px] py-[14px]">
            <p className="text-[13px] text-dash-muted">Published</p>
            <p className="numeric mt-[6px] text-[20px] font-semibold text-dash-green">
              {content.published_blog_posts.toLocaleString("en-KE")}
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
                  onClick={() => void removePost(row)}
                  className="text-dash-red hover:bg-dash-red/10"
                />
              </div>
            ),
          },
        ]}
        rows={rows}
        loading={isLoading}
        emptyTitle={error ? "Could not load blog posts" : "No blog posts yet"}
        emptyDescription={
          error
            ? "Check the API is reachable, then reload."
            : "Write a new article or try a different search."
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
              New post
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
          title={editing ? "Edit blog post" : "New blog post"}
          description={
            editing
              ? "Update this article. Changing the title updates its slug."
              : "Write an article. Drafts stay hidden until published."
          }
          submitLabel={editing ? "Save changes" : "Create post"}
          initialValues={initialValues}
          uploadImage={async (file) => (await adminApi.uploadImage(file)).data.url}
          fields={[
            { id: "title", label: "Title", placeholder: "How to choose a home internet plan" },
            {
              id: "category",
              label: "Category",
              placeholder: "Internet basics",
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
              id: "image_url",
              label: "Cover image",
              type: "image",
              required: false,
              placeholder: "https://example.com/cover.jpg",
              hint: "Paste an image URL or upload a file.",
            },
            {
              id: "published_at",
              label: "Published date",
              type: "date",
              required: false,
            },
            {
              id: "excerpt",
              label: "Excerpt",
              type: "textarea",
              rows: 2,
              required: false,
              placeholder: "Short summary shown on the blog listing",
            },
            {
              id: "content",
              label: "Content",
              type: "textarea",
              rows: 10,
              placeholder: "Write the article content…",
              hint: "Plain text or Markdown.",
            },
          ]}
          onSubmit={(values) => {
            if ((values["content"] ?? "").trim().length < 10) {
              toast.error("Content must be at least 10 characters.");
              return false;
            }
            void savePost(values, editing?.id ?? null);
            return true;
          }}
        />
      ) : null}
    </Page>
  );
}
