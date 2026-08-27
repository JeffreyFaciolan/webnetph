<?php

namespace App\Http\Middleware;

use App\Models\CmsRole;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->hasCmsRole(CmsRole::SLUG_ADMIN)) {
            abort(Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}