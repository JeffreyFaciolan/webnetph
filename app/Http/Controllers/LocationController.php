<?php

namespace App\Http\Controllers;

use App\Services\PhilippineLocationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Serves PSGC province/city lookups for the cascading address dropdowns,
 * proxied server-side through PhilippineLocationService so responses stay
 * cached and normalised for the frontend.
 */
class LocationController extends Controller
{
    public function __construct(private readonly PhilippineLocationService $locations) {}

    public function provinces(): JsonResponse
    {
        return response()->json(['data' => $this->locations->provinces()]);
    }

    public function cities(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'province' => ['required', 'string'],
        ]);

        return response()->json(['data' => $this->locations->cities($validated['province'])]);
    }
}
