<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsWorker
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Pastikan user sudah login dan memiliki role 'Worker'
        if ($request->user() && $request->user()->role === 'Worker') {
            return $next($request);
        }

        // Jika bukan worker, beri respon terlarang
        return response()->json(['message' => 'Unauthorized. Only workers can access this.'], 403);
    }
}
