<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\Admin\Concerns\AuditsPlatformChanges;
use App\Http\Controllers\Controller;
use App\Models\PortfolioItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PortfolioController extends Controller
{
    use AuditsPlatformChanges;

    public function index(Request $request): JsonResponse
    {
        $query = PortfolioItem::query()->with('author:id,name,email');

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
                    ->orWhereLike('description', "%{$search}%");
            });
        }

        $items = $query->latest()->paginate($this->perPage($request, 20));

        return response()->json([
            'data' => $items->getCollection()->map(fn (PortfolioItem $item): array => $this->itemArray($item)),
            'meta' => [
                'total' => $items->total(),
                'per_page' => $items->perPage(),
                'current_page' => $items->currentPage(),
                'last_page' => $items->lastPage(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->rules(true));
        $data['category'] = $data['category'] ?? 'General';
        $data['status'] = $data['status'] ?? 'draft';
        $data['uploaded_at'] = $data['uploaded_at'] ?? now();

        $item = PortfolioItem::create(array_merge($data, [
            'public_id' => 'prj_'.Str::lower(Str::random(10)),
            'author_id' => $request->user()?->id,
        ]));

        $this->auditPlatform($request, 'platform.portfolio.created', $item->public_id);

        return response()->json(['data' => $this->itemArray($item->load('author:id,name,email'))], 201);
    }

    public function show(string $publicId): JsonResponse
    {
        $item = PortfolioItem::with('author:id,name,email')->where('public_id', $publicId)->firstOrFail();

        return response()->json(['data' => $this->itemArray($item)]);
    }

    public function update(Request $request, string $publicId): JsonResponse
    {
        $item = PortfolioItem::where('public_id', $publicId)->firstOrFail();
        $data = $request->validate($this->rules(false, $item->id));

        $item->update($data);
        $this->auditPlatform($request, 'platform.portfolio.updated', $item->public_id);

        return response()->json(['data' => $this->itemArray($item->refresh()->load('author:id,name,email'))]);
    }

    public function destroy(Request $request, string $publicId): Response
    {
        $item = PortfolioItem::where('public_id', $publicId)->firstOrFail();
        $item->delete();
        $this->auditPlatform($request, 'platform.portfolio.deleted', $publicId);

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
            'slug' => ['sometimes', 'nullable', 'string', 'max:220', Rule::unique('portfolio_items', 'slug')->ignore($ignoreId)],
            'category' => ['sometimes', 'string', 'max:80'],
            'description' => [$req, 'string', 'min:10'],
            'image_url' => ['sometimes', 'nullable', 'string', 'max:2048'],
            'status' => ['sometimes', 'string', 'in:draft,published'],
            'uploaded_at' => ['sometimes', 'nullable', 'date'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function itemArray(PortfolioItem $item): array
    {
        return [
            'id' => $item->public_id,
            'title' => $item->title,
            'slug' => $item->slug,
            'category' => $item->category,
            'description' => $item->description,
            'image_url' => $item->image_url,
            'status' => $item->status,
            'uploaded_at' => $item->uploaded_at?->toIso8601String(),
            'author_name' => $item->author?->name,
            'created_at' => $item->created_at?->toIso8601String(),
            'updated_at' => $item->updated_at?->toIso8601String(),
        ];
    }
}
