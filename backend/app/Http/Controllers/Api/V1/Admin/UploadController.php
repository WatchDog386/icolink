<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\Admin\Concerns\AuditsPlatformChanges;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class UploadController extends Controller
{
    use AuditsPlatformChanges;

    public function image(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
        ], [
            'file.mimes' => 'Upload a JPG, PNG, WebP or GIF image.',
            'file.max' => 'Images can be up to 5 MB.',
            'file.uploaded' => "That image didn't upload. Try a JPG, PNG, WebP or GIF of up to 5 MB.",
        ]);

        $file = $request->file('file');
        $path = $file->store('content/'.now()->format('Y/m'), 'public');
        $url = Storage::disk('public')->url($path);

        $this->auditPlatform($request, 'platform.image.uploaded', $path);

        return response()->json([
            'data' => [
                'url' => $url,
                'path' => $path,
            ],
        ], 201);
    }
}
