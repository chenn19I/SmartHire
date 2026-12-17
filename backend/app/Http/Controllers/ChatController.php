<?php

namespace App\Http\Controllers;

use App\Services\AiService;
use Illuminate\Http\Request;

class ChatController extends Controller
{
    public function chat(Request $request)
    {
        $request->validate([
            'message' => 'required|string',
            'history' => 'nullable|array',
        ]);

        try {
            $aiService = new AiService();
            $user = $request->user();
            $reply = $aiService->getChatbotResponse(
                $request->message,
                $request->history ?? [],
                $user ? ['username' => $user->username, 'role' => $user->role] : []
            );

            return response()->json([
                'status' => true,
                'reply' => $reply,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'AI Error: ' . $e->getMessage(),
            ], 500);
        }
    }
}
