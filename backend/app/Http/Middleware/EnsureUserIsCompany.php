<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsCompany
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Pastikan user sudah login dan memiliki role 'Company'
        if ($request->user() && $request->user()->role === 'Company') {
            return $next($request);
        }

        // Jika bukan company, beri respon terlarang
        return response()->json(['message' => 'Unauthorized. Only companies can access this.'], 403);
    }
}
