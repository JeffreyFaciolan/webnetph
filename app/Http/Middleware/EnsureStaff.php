<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Gate for the whole /admin area: only active admins and editors get in.
 * Fine-grained rules (who can delete, manage users, etc.) live in policies.
 */
class EnsureStaff
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->isActive()) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors(['email' => 'This account has been suspended.']);
        }

        abort_unless($user?->isStaff(), Response::HTTP_FORBIDDEN);

        return $next($request);
    }
}
