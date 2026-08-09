import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { notificationApi } from "../api/resources";
import { AppNotification } from "../types";

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const load = async () => {
    setLoading(true);
    try {
      const res = await notificationApi.getMine();
      setNotifications(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  // Poll every 30s so new orders/status changes surface without a manual refresh.
  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpen = () => {
    setOpen((o) => !o);
  };

  const handleMarkRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    await notificationApi.markRead(id);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={handleOpen}
        className="relative p-2 rounded-card text-ink-soft hover:bg-ink/5 hover:text-ink transition-colors"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-marigold-400 text-white text-[10px] font-medium rounded-full flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-surface border border-line rounded-card shadow-lg z-20 max-h-96 overflow-y-auto">
          <div className="px-4 py-3 border-b border-line font-display font-semibold text-sm text-ink">
            Notifications
          </div>
          {loading && notifications.length === 0 ? (
            <div className="px-4 py-6 text-sm text-ink-soft text-center">Loading...</div>
          ) : notifications.length === 0 ? (
            <div className="px-4 py-6 text-sm text-ink-soft text-center">
              Nothing here yet.
            </div>
          ) : (
            notifications.map((n) => (
              <button
                key={n._id}
                onClick={() => !n.isRead && handleMarkRead(n._id)}
                className={`w-full text-left px-4 py-3 border-b border-line last:border-0 hover:bg-ink/5 transition-colors ${
                  !n.isRead ? "bg-denim-50/50" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-medium text-ink">{n.title}</span>
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-marigold-400 mt-1 shrink-0" />}
                </div>
                <p className="text-xs text-ink-soft mt-0.5">{n.message}</p>
                <p className="text-[10px] text-ink-soft/70 mt-1 font-mono">{timeAgo(n.createdAt)}</p>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
