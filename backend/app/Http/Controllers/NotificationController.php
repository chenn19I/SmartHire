<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'status' => true,
            'message' => 'Notifications retrieved successfully',
            'data' => [
                'unread_count' => $user->unreadNotifications()->count(),
                'list' => $user->notifications()->latest()->paginate(15),
            ],
        ]);
    }

    public function markAsRead(Request $request, $id)
    {
        $notification = $request->user()->notifications()->where('id', $id)->first();

        if ($notification) {
            $notification->markAsRead();
            return response()->json(['status' => true, 'message' => 'Notification marked as read']);
        }

        return response()->json(['status' => false, 'message' => 'Notification not found'], 404);
    }

    public function markAllRead(Request $request)
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);
        return response()->json(['status' => true, 'message' => 'All notifications marked as read']);
    }
}
