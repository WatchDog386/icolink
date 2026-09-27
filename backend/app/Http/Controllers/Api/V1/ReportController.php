<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\ReportResource;
use App\Jobs\GenerateReport;
use App\Models\Report;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;

class ReportController extends Controller
{
    use ResolvesMerchant;

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $reports = Report::where('merchant_id', $this->merchant($request)->id)
            ->where('livemode', $this->livemode($request))
            ->latest()
            ->paginate($this->perPage($request));

        return ReportResource::collection($reports);
    }

    /**
     * Queue a new export job.
     */
    public function store(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'kind' => ['required', 'string', 'in:transactions,revenue,fees,payouts,refunds,settlements,customers'],
            'format' => ['sometimes', 'string', 'in:csv,pdf'],
        ]);

        $report = Report::create([
            'merchant_id' => $merchant->id,
            'livemode' => $this->livemode($request),
            'requested_by' => $request->user()?->id,
            'kind' => $data['kind'],
            'format' => $data['format'] ?? 'csv',
            'status' => 'queued',
        ]);
        $this->audit($request, 'report_queued', $report->kind);

        GenerateReport::dispatch($report->id);

        return response()->json(['data' => new ReportResource($report)], 201);
    }

    /**
     * Download a finished export.
     */
    public function download(Request $request, string $id): mixed
    {
        $report = Report::where('merchant_id', $this->merchant($request)->id)
            ->where('livemode', $this->livemode($request))
            ->findOrFail($id);

        abort_unless($report->status === 'ready' && $report->path, 409, 'Report is still rendering.');

        return Storage::disk('local')->download($report->path, $report->filename);
    }
}
