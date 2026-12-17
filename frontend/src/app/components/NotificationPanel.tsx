import { Bell, CheckCheck } from "lucide-react";
import { useNavigate } from "react-router";
import { useApp } from "../context/AppContext";

export function NotificationPanel({ onClose }: { onClose?: () => void }) {
  const { state, markNotificationRead, markAllNotificationsRead } = useApp();
  const navigate = useNavigate();

  const unreadCount = state.notifications.filter((n) => !n.read_at).length;

  return (
    <div
      className="
      absolute
      right-0
      mt-2
      w-96
      rounded-2xl
      border border-slate-200 dark:border-slate-700
      bg-white
      dark:bg-slate-800
      shadow-xl
      z-50
      overflow-hidden
      "
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-blue-600" />
          <h2 className="text-base font-semibold dark:text-white">Notifications</h2>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllNotificationsRead()}
            className="flex items-center gap-1 text-xs text-blue-600 hover:underline font-medium"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
        )}
      </div>

      <div className="max-h-[420px] overflow-y-auto">
        {state.notifications.length === 0 && (
          <div className="p-6 text-center text-zinc-500 text-sm">
            No notifications
          </div>
        )}

        {state.notifications.map((notification) => (
          <button
            key={notification.id}
            type="button"
            onClick={() => {
              if (!notification.read_at) {
                markNotificationRead(notification.id);
              }
              if (notification.data?.url) {
                navigate(notification.data.url);
                onClose?.();
              }
            }}
            className={`
              w-full text-left p-4 border-b border-slate-100 dark:border-slate-700/70 transition
              hover:bg-slate-50 dark:hover:bg-slate-700/50
              ${!notification.read_at ? "bg-sky-50/70 dark:bg-sky-500/10" : ""}
            `}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="font-semibold text-sm dark:text-white">
                  {notification.data?.title}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {notification.data?.message}
                </p>
                <span className="text-xs text-zinc-400 mt-2 block">
                  {new Date(notification.created_at).toLocaleString()}
                </span>
              </div>
              {!notification.read_at && (
                <span className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 shrink-0" />
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
