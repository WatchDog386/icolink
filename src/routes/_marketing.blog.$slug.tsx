import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import {
  fxBlueGradient,
  fxCopy,
  fxPageH1,
  fxPageH2,
  Triangle,
} from "@/components/app/marketing/fx";
import { publicApi } from "@/lib/api";
import { shortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/blog/$slug")({
  head: () => ({
    meta: [{ title: "Blog — ICOLINK" }],
  }),
  component: BlogPostPage,
});

function BlogPostPage() {
  const { slug } = Route.useParams();
  const query = useQuery({
    queryKey: ["public", "blog-post", slug],
    queryFn: () => publicApi.blogPost(slug),
  });

  const post = query.data?.data;
  const paragraphs = (post?.content ?? "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <section style={{ background: fxBlueGradient }}>
        <div className="page-container">
          <div className="mx-auto max-w-[900px] py-[80px] text-center lg:py-[100px]">
            <Link
              to="/blog"
              className="inline-flex items-center gap-[8px] fs-14 font-medium uppercase tracking-[0.03em] text-white/80 transition-opacity hover:opacity-70"
            >
              <ArrowLeft className="size-[16px]" aria-hidden />
              All posts
            </Link>
            <h1 className={cn(fxPageH1, "mt-[20px] text-white")}>
              {post?.title ?? (query.isLoading ? "Loading post…" : "Blog post")}
            </h1>
            {post ? (
              <p className="mt-[16px] fs-14 uppercase tracking-[0.04em] text-white/80">
                {post.category}
                {post.published_at ? ` · ${shortDate(post.published_at)}` : ""}
                {post.author_name ? ` · ${post.author_name}` : ""}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="page-container py-[50px] lg:py-[70px]">
          <article className="mx-auto max-w-[760px]">
            {query.isLoading ? (
              <p className={fxCopy}>Loading post…</p>
            ) : query.error || !post ? (
              <div>
                <h2 className={cn(fxPageH2, "text-fx-navy")}>Post not found</h2>
                <p className={cn(fxCopy, "mt-[12px]")}>
                  This post may have been removed or is not published yet.
                </p>
                <Link
                  to="/blog"
                  className="mt-[20px] inline-flex items-center gap-[8px] fs-14 font-medium uppercase tracking-[0.03em] text-fx-navy hover:opacity-70"
                >
                  Back to the blog
                  <Triangle />
                </Link>
              </div>
            ) : (
              <>
                {post.image_url ? (
                  <img
                    src={post.image_url}
                    alt=""
                    className="mb-[30px] w-full rounded-[10px] object-cover"
                  />
                ) : null}
                {post.excerpt ? (
                  <p className="mb-[24px] fs-18 leading-[1.5] text-black/80">{post.excerpt}</p>
                ) : null}
                <div className="space-y-[18px]">
                  {paragraphs.map((paragraph, index) => (
                    <p key={index} className="fs-16 lh-26 whitespace-pre-line text-black">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </>
            )}
          </article>
        </div>
      </section>
    </>
  );
}
