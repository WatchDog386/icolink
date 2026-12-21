<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\Admin\Concerns\AuditsPlatformChanges;
use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class BlogPostController extends Controller
{
    use AuditsPlatformChanges;

    public function index(Request $request): JsonResponse
    {
        $query = BlogPost::query()->with('author:id,name,email');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($category = $request->query('category')) {
            $query->where('category', $category);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->whereLike('title', "%{$search}%")
                    ->orWhereLike('slug', "%{$search}%")
                    ->orWhereLike('category', "%{$search}%")
                    ->orWhereLike('excerpt', "%{$search}%");
            });
        }

        $posts = $query->latest()->paginate($this->perPage($request, 20));

        return response()->json([
            'data' => $posts->getCollection()->map(fn (BlogPost $post): array => $this->postArray($post)),
            'meta' => [
                'total' => $posts->total(),
                'per_page' => $posts->perPage(),
                'current_page' => $posts->currentPage(),
                'last_page' => $posts->lastPage(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->rules(true));
        $data['category'] = $data['category'] ?? 'General';
        $data['status'] = $data['status'] ?? 'draft';
        $data['published_at'] = $data['status'] === 'published'
            ? ($data['published_at'] ?? now())
            : ($data['published_at'] ?? null);
        $data['excerpt'] = $data['excerpt'] ?? Str::limit(trim(strip_tags($data['content'])), 180);

        $post = BlogPost::create(array_merge($data, [
            'public_id' => 'post_'.Str::lower(Str::random(10)),
            'author_id' => $request->user()?->id,
        ]));

        $this->auditPlatform($request, 'platform.blog_post.created', $post->public_id);

        return response()->json(['data' => $this->postArray($post->load('author:id,name,email'))], 201);
    }

    public function show(string $publicId): JsonResponse
    {
        $post = BlogPost::with('author:id,name,email')->where('public_id', $publicId)->firstOrFail();

        return response()->json(['data' => $this->postArray($post)]);
    }

    public function update(Request $request, string $publicId): JsonResponse
    {
        $post = BlogPost::where('public_id', $publicId)->firstOrFail();
        $data = $request->validate($this->rules(false, $post->id));

        if (array_key_exists('status', $data)) {
            if ($data['status'] === 'published' && ! $post->published_at && empty($data['published_at'])) {
                $data['published_at'] = now();
            }
        }
        if (array_key_exists('content', $data) && ! array_key_exists('excerpt', $data)) {
            $data['excerpt'] = Str::limit(trim(strip_tags($data['content'])), 180);
        }

        $post->update($data);
        $this->auditPlatform($request, 'platform.blog_post.updated', $post->public_id);

        return response()->json(['data' => $this->postArray($post->refresh()->load('author:id,name,email'))]);
    }

    public function destroy(Request $request, string $publicId): Response
    {
        $post = BlogPost::where('public_id', $publicId)->firstOrFail();
        $post->delete();
        $this->auditPlatform($request, 'platform.blog_post.deleted', $publicId);

        return response()->noContent();
    }

    /**
     * @return array<string, list<mixed>>
     */
    private function rules(bool $creating, ?int $ignoreId = null): array
    {
        $req = $creating ? 'required' : 'sometimes';

        return [
            'title' => [$req, 'string', 'max:200'],
            'slug' => ['sometimes', 'nullable', 'string', 'max:220', Rule::unique('blog_posts', 'slug')->ignore($ignoreId)],
            'category' => ['sometimes', 'string', 'max:80'],
            'excerpt' => ['sometimes', 'nullable', 'string', 'max:500'],
            'content' => [$req, 'string', 'min:10'],
            'image_url' => ['sometimes', 'nullable', 'string', 'max:2048'],
            'status' => ['sometimes', 'string', 'in:draft,published'],
            'published_at' => ['sometimes', 'nullable', 'date'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function postArray(BlogPost $post): array
    {
        return [
            'id' => $post->public_id,
            'title' => $post->title,
            'slug' => $post->slug,
            'category' => $post->category,
            'excerpt' => $post->excerpt,
            'content' => $post->content,
            'image_url' => $post->image_url,
            'status' => $post->status,
            'published_at' => $post->published_at?->toIso8601String(),
            'author_name' => $post->author?->name,
            'author_email' => $post->author?->email,
            'created_at' => $post->created_at?->toIso8601String(),
            'updated_at' => $post->updated_at?->toIso8601String(),
        ];
    }
}
