<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\InternetPackage;
use App\Models\PortfolioItem;
use App\Models\ServiceRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PublicSiteController extends Controller
{
    private const LOCATIONS = ['Nyahururu', 'Maralal', 'Ol Kalou', 'Ma4'];

    public function blogPosts(Request $request): JsonResponse
    {
        $query = BlogPost::query()->where('status', 'published');

        if ($category = trim((string) $request->query('category', ''))) {
            $query->where('category', $category);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->whereLike('title', "%{$search}%")
                    ->orWhereLike('excerpt', "%{$search}%")
                    ->orWhereLike('category', "%{$search}%");
            });
        }

        $posts = $query->orderByDesc('published_at')->orderByDesc('id')
            ->paginate($this->perPage($request, 30));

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

    public function blogPost(string $slug): JsonResponse
    {
        $post = BlogPost::where('status', 'published')->where('slug', $slug)->firstOrFail();

        return response()->json(['data' => $this->postArray($post)]);
    }

    public function portfolioItems(Request $request): JsonResponse
    {
        $query = PortfolioItem::query()->where('status', 'published');

        if ($category = trim((string) $request->query('category', ''))) {
            $query->where('category', $category);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search): void {
                $q->whereLike('title', "%{$search}%")
                    ->orWhereLike('description', "%{$search}%")
                    ->orWhereLike('category', "%{$search}%");
            });
        }

        $items = $query->orderByDesc('uploaded_at')->orderByDesc('id')
            ->paginate($this->perPage($request, 30));

        return response()->json([
            'data' => $items->getCollection()->map(fn (PortfolioItem $item): array => [
                'id' => $item->public_id,
                'title' => $item->title,
                'slug' => $item->slug,
                'category' => $item->category,
                'description' => $item->description,
                'image_url' => $item->image_url,
                'uploaded_at' => $item->uploaded_at?->toIso8601String(),
            ]),
            'meta' => [
                'total' => $items->total(),
                'per_page' => $items->perPage(),
                'current_page' => $items->currentPage(),
                'last_page' => $items->lastPage(),
            ],
        ]);
    }

    public function packages(): JsonResponse
    {
        $packages = InternetPackage::query()
            ->where('status', 'published')
            ->orderBy('sort_order')
            ->orderBy('speed_mbps')
            ->get();

        $grouped = [];
        foreach (self::LOCATIONS as $location) {
            $grouped[$location] = $packages
                ->where('location', $location)
                ->values()
                ->map(fn (InternetPackage $package): array => $this->packageArray($package))
                ->all();
        }

        foreach ($packages as $package) {
            if (! array_key_exists($package->location, $grouped)) {
                $grouped[$package->location] = $packages
                    ->where('location', $package->location)
                    ->values()
                    ->map(fn (InternetPackage $package): array => $this->packageArray($package))
                    ->all();
            }
        }

        $locations = array_values(array_filter(
            array_merge(self::LOCATIONS, $packages->pluck('location')->unique()->all()),
            fn (string $location, int $index): bool => array_search($location, array_merge(self::LOCATIONS, $packages->pluck('location')->unique()->all()), true) === $index,
            ARRAY_FILTER_USE_BOTH,
        ));

        return response()->json([
            'data' => [
                'locations' => $locations,
                'packages' => $grouped,
            ],
        ]);
    }

    public function storeRequest(Request $request): JsonResponse
    {
        $data = $request->validate([
            'source' => ['required', 'string', Rule::in(['contact_form', 'package_request', 'testimonial'])],
            'name' => ['required', 'string', 'max:160'],
            'phone' => ['required', 'string', 'max:40'],
            'email' => ['sometimes', 'nullable', 'email', 'max:190'],
            'location' => ['sometimes', 'nullable', 'string', 'max:120'],
            'address' => ['required_if:source,package_request', 'nullable', 'string', 'max:500'],
            'reason' => ['sometimes', 'nullable', 'string', 'max:160'],
            'topic' => ['sometimes', 'nullable', 'string', 'max:160'],
            'message' => ['required_if:source,contact_form', 'nullable', 'string', 'max:5000'],
            'package_id' => ['sometimes', 'nullable', 'string', 'max:60'],
            'package_name' => ['sometimes', 'nullable', 'string', 'max:120'],
            'plan_speed' => ['sometimes', 'nullable', 'string', 'max:60'],
            'plan_price' => ['sometimes', 'nullable', 'integer', 'min:0'],
        ]);

        $package = null;
        if (! empty($data['package_id'])) {
            $package = InternetPackage::where('public_id', $data['package_id'])
                ->where('status', 'published')
                ->first();
            if ($package === null) {
                return response()->json([
                    'message' => 'That package is no longer available.',
                    'errors' => ['package_id' => ['That package is no longer available.']],
                ], 422);
            }
        }

        $serviceRequest = ServiceRequest::create([
            'public_id' => 'req_'.Str::lower(Str::random(10)),
            'source' => $data['source'],
            'name' => trim($data['name']),
            'phone' => trim($data['phone']),
            'email' => filled($data['email'] ?? null) ? trim((string) $data['email']) : null,
            'location' => filled($data['location'] ?? null) ? trim((string) $data['location']) : null,
            'address' => filled($data['address'] ?? null) ? trim((string) $data['address']) : null,
            'reason' => filled($data['reason'] ?? null) ? trim((string) $data['reason']) : null,
            'topic' => filled($data['topic'] ?? null) ? trim((string) $data['topic']) : null,
            'message' => filled($data['message'] ?? null) ? trim((string) $data['message']) : null,
            'package_id' => $package?->id,
            'package_name' => $package?->name ?? ($data['package_name'] ?? null),
            'plan_speed' => $package?->speed_mbps !== null ? $package->speed_mbps.' Mbps' : ($data['plan_speed'] ?? null),
            'plan_price' => $package?->price ?? (int) ($data['plan_price'] ?? 0),
            'status' => 'new',
        ]);

        $waText = $this->whatsappMessage($serviceRequest);
        $waUrl = $this->whatsappUrl($waText);

        return response()->json([
            'data' => [
                'id' => $serviceRequest->public_id,
                'status' => $serviceRequest->status,
                'created_at' => $serviceRequest->created_at?->toIso8601String(),
                'wa_url' => $waUrl,
                'whatsapp_number' => $this->whatsappNumber(),
                'message_text' => $waText,
            ],
        ], 201);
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
            'published_at' => $post->published_at?->toIso8601String(),
            'author_name' => $post->author?->name,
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
        ];
    }

    private function whatsappNumber(): string
    {
        $number = preg_replace('/\D+/', '', (string) config('services.whatsapp.number', '254703126213'));

        return $number ?: '254703126213';
    }

    private function whatsappUrl(string $text): string
    {
        return 'https://wa.me/'.$this->whatsappNumber().'?text='.rawurlencode($text);
    }

    private function whatsappMessage(ServiceRequest $serviceRequest): string
    {
        if ($serviceRequest->source === 'package_request') {
            $lines = [
                'Hello ICOLINK, I would like to request this internet package.',
                '',
                'Package: '.($serviceRequest->package_name ?? 'Custom').' — '.($serviceRequest->plan_speed ?? ''),
                'Price: KSh '.number_format($serviceRequest->plan_price / 100).' per month',
                'Location: '.($serviceRequest->location ?? 'Not given'),
                'Name: '.$serviceRequest->name,
                'Phone: '.$serviceRequest->phone,
            ];
            if ($serviceRequest->email) {
                $lines[] = 'Email: '.$serviceRequest->email;
            }
            $lines[] = 'Installation address: '.($serviceRequest->address ?? 'Not given');
            if ($serviceRequest->message) {
                $lines[] = 'Notes: '.$serviceRequest->message;
            }

            return implode("\n", $lines);
        }

        $lines = [
            'Hello ICOLINK, I have a new enquiry.',
            '',
            'Name: '.$serviceRequest->name,
            'Phone: '.$serviceRequest->phone,
        ];
        if ($serviceRequest->email) {
            $lines[] = 'Email: '.$serviceRequest->email;
        }
        if ($serviceRequest->reason) {
            $lines[] = 'Reason: '.$serviceRequest->reason;
        }
        if ($serviceRequest->topic) {
            $lines[] = 'Topic: '.$serviceRequest->topic;
        }
        if ($serviceRequest->message) {
            $lines[] = 'Message: '.$serviceRequest->message;
        }

        return implode("\n", $lines);
    }
}
