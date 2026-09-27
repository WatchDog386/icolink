<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ResolvesMerchant;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\MerchantResource;
use App\Models\Merchant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SettingsController extends Controller
{
    use ResolvesMerchant;

    /**
     * Show merchant business settings.
     */
    public function show(Request $request): MerchantResource
    {
        return new MerchantResource($this->merchant($request));
    }

    /**
     * Update merchant business settings.
     */
    public function update(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $data = $request->validate([
            'trading_name' => ['sometimes', 'string', 'max:255'],
            'legal_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'email' => ['sometimes', 'email', 'max:255'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:20'],
        ]);

        $merchant->update($data);
        $this->audit($request, 'settings_updated', 'merchant');

        return response()->json(['data' => new MerchantResource($merchant->fresh())]);
    }

    /**
     * The Settings pages' preferences (contact, notifications, collections,
     * payouts, system), saved values over the defaults.
     */
    public function preferences(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->merchant($request)->allSettings()]);
    }

    /**
     * Save some preferences. Only the keys sent change; unknown sections and
     * keys are refused rather than stored.
     */
    public function updatePreferences(Request $request): JsonResponse
    {
        $merchant = $this->merchant($request);

        $unknown = array_diff(array_keys($request->all()), array_keys(Merchant::SETTING_DEFAULTS));
        abort_if($unknown !== [], 422, 'Unknown settings: '.implode(', ', $unknown).'.');

        $data = $request->validate($this->preferenceRules($request));

        $saved = $merchant->settings ?? [];
        foreach ($data as $section => $values) {
            // Stored as the default's type: "1" becomes true, null becomes "".
            $typed = [];
            foreach ($values as $key => $value) {
                $typed[$key] = is_bool(Merchant::SETTING_DEFAULTS[$section][$key])
                    ? (bool) $value
                    : trim((string) $value);
            }
            $saved[$section] = array_merge((array) ($saved[$section] ?? []), $typed);
        }
        $merchant->update(['settings' => $saved]);
        $this->audit($request, 'settings_updated', implode(',', array_keys($data)));

        return response()->json(['data' => $merchant->fresh()->allSettings()]);
    }

    /**
     * One rule per known key: booleans stay booleans, and the few choices
     * are limited to what the dashboard offers.
     *
     * @return array<string, list<mixed>>
     */
    private function preferenceRules(Request $request): array
    {
        $choices = [
            'payouts.schedule' => ['daily', 'weekly', 'monthly', 'manual'],
            'collections.feeBearer' => ['business', 'customer'],
            'system.currency' => ['KES', 'USD'],
        ];
        $emails = ['contact.generalEmail', 'contact.supportEmail'];

        $rules = [];
        foreach (Merchant::SETTING_DEFAULTS as $section => $defaults) {
            $rules[$section] = ['sometimes', 'array:'.implode(',', array_keys($defaults))];
            foreach ($defaults as $key => $default) {
                $path = "{$section}.{$key}";
                $rules[$path] = match (true) {
                    is_bool($default) => ['sometimes', 'boolean'],
                    isset($choices[$path]) => ['sometimes', Rule::in($choices[$path])],
                    in_array($path, $emails, true) => ['sometimes', 'nullable', 'email', 'max:255'],
                    $path === 'system.timezone' => ['sometimes', 'timezone:all'],
                    default => ['sometimes', 'nullable', 'string', 'max:500'],
                };
            }
        }

        return $rules;
    }
}
