<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\Admin\Concerns\AuditsPlatformChanges;
use App\Http\Controllers\Controller;
use App\Models\InternetPackage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class InternetPackageController extends Controller
{
    use AuditsPlatformChanges;

    public function index(Request $request): JsonResponse
    {
        $query = InternetPackage::query();

        if ($location = $request->query('location')) {
            $query->where('location', $location);
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->whereLike('name', "%{$search}%")
                    ->orWhereLike('location', "%{$search}%")
                    ->orWhereLike('ideal_for', "%{$search}%");
            });
        }

        $packages = $query->orderBy('location')->orderBy('sort_order')->orderBy('speed_mbps')
            ->paginate($this->perPage($request, 50));

        return response()->json([
            'data' => $packages->getCollection()->map(fn (InternetPackage $package): array => $this->packageArray($package)),
            'meta' => [
                'total' => $packages->total(),
                'per_page' => $packages->perPage(),
                'current_page' => $packages->currentPage(),
                'last_page' => $packages->lastPage(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->rules(true));
        $data['status'] = $data['status'] ?? 'draft';
        $data['popular'] = $data['popular'] ?? false;
        $data['sort_order'] = $data['sort_order'] ?? 0;

        $package = InternetPackage::create(array_merge($data, [
            'public_id' => 'pkg_'.Str::lower(Str::random(10)),
        ]));

        $this->auditPlatform($request, 'platform.package.created', $package->public_id);

        return response()->json(['data' => $this->packageArray($package)], 201);
    }

    public function show(string $publicId): JsonResponse
    {
        $package = InternetPackage::where('public_id', $publicId)->firstOrFail();

        return response()->json(['data' => $this->packageArray($package)]);
    }

    public function update(Request $request, string $publicId): JsonResponse
    {
        $package = InternetPackage::where('public_id', $publicId)->firstOrFail();
        $data = $request->validate($this->rules(false, $package->id, $package->location));
        $package->update($data);
        $this->auditPlatform($request, 'platform.package.updated', $package->public_id);

        return response()->json(['data' => $this->packageArray($package->refresh())]);
    }

    public function destroy(Request $request, string $publicId): Response
    {
        $package = InternetPackage::where('public_id', $publicId)->firstOrFail();
        $package->delete();
        $this->auditPlatform($request, 'platform.package.deleted', $publicId);

        return response()->noContent();
    }

    /**
     * @return array<string, list<mixed>>
     */
    private function rules(bool $creating, ?int $ignoreId = null, ?string $currentLocation = null): array
    {
        $req = $creating ? 'required' : 'sometimes';
        $location = (string) request()->input('location', $currentLocation ?? '');

        return [
            'location' => [$req, 'string', 'max:80'],
            'name' => [$req, 'string', 'max:80'],
            'speed_mbps' => [
                $req,
                'integer',
                'min:1',
                'max:100000',
                Rule::unique('internet_packages', 'speed_mbps')
                    ->where(fn ($query) => $query->where('location', $location))
                    ->ignore($ignoreId),
            ],
            'price' => [$req, 'integer', 'min:0'],
            'ideal_for' => ['sometimes', 'nullable', 'string', 'max:120'],
            'features' => ['sometimes', 'nullable', 'array'],
            'features.*' => ['string', 'max:160'],
            'excluded_features' => ['sometimes', 'nullable', 'array'],
            'excluded_features.*' => ['string', 'max:160'],
            'popular' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'status' => ['sometimes', 'string', 'in:draft,published'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function packageArray(InternetPackage $package): array
    {
        return [
            'id' => $package->public_id,
            'location' => $package->location,
            'name' => $package->name,
            'speed_mbps' => $package->speed_mbps,
            'price' => $package->price,
            'ideal_for' => $package->ideal_for,
            'features' => $package->features ?? [],
            'excluded_features' => $package->excluded_features ?? [],
            'popular' => (bool) $package->popular,
            'sort_order' => $package->sort_order,
            'status' => $package->status,
            'created_at' => $package->created_at?->toIso8601String(),
            'updated_at' => $package->updated_at?->toIso8601String(),
        ];
    }
}
