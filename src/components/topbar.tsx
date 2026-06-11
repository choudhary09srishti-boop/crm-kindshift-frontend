import { Bell, Search, X, CheckCheck } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/lib/auth";
import { useState } from "react";

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "task" | "report" | "feedback" | "reminder";
}

const initialNotifications: Notification[] = [
  { id: "N-001", title: "New task assigned", message: "Jordan Lee assigned you 'Complete API documentation'", time: "2 min ago", read: false, type: "task" },
  { id: "N-002", title: "Feedback received", message: "You have new feedback on your daily report", time: "1 hr ago", read: false, type: "feedback" },
  { id: "N-003", title: "Report reminder", message: "Don't forget to submit today's daily report", time: "3 hr ago", read: false, type: "reminder" },
  { id: "N-004", title: "Task due today", message: "Task 'Review pull request #42' is due today", time: "5 hr ago", read: true, type: "task" },
  { id: "N-005", title: "Manager replied", message: "Jordan Lee replied to your feedback comment", time: "Yesterday", read: true, type: "feedback" },
];

const typeIcon: Record<string, string> = {
  task: "📋",
  report: "📄",
  feedback: "💬",
  reminder: "⏰",
};

export function TopBar({ title }: { title: string }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [open, setOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 px-4 sm:px-6 glass-strong border-b border-border/60">
      <SidebarTrigger />
      <div className="hidden md:block">
        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
        <p className="text-xs text-muted-foreground">
          Welcome back, {user?.name.split(" ")[0]} — here's what's happening today.
        </p>
      </div>
      <div className="flex-1" />
      <div className="relative hidden sm:block w-64">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search reports, tasks…" className="pl-9 bg-background/50" />
      </div>

      {/* Notification Bell */}
      <div className="relative">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Notifications"
          onClick={() => setOpen((prev) => !prev)}
          className="relative"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span
              className="absolute -top-1 -right-1 h-4 w-4 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}
            >
              {unreadCount}
            </span>
          )}
        </Button>

        {/* Dropdown */}
        {open && (
          <div className="absolute right-0 top-12 w-80 rounded-2xl border border-border/60 bg-background shadow-xl z-50 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
              <div>
                <p className="text-sm font-semibold">Notifications</p>
                <p className="text-xs text-muted-foreground">{unreadCount} unread</p>
              </div>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={markAllRead}
                    className="text-xs h-7 px-2 text-primary"
                  >
                    <CheckCheck size={12} className="mr-1" />
                    Mark all read
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setOpen(false)}
                >
                  <X size={14} />
                </Button>
              </div>
            </div>

            {/* Notification List */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  No notifications
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => markRead(n.id)}
                    className={`flex items-start gap-3 px-4 py-3 border-b border-border/40 cursor-pointer hover:bg-accent/30 transition ${
                      !n.read ? "bg-primary/5" : ""
                    }`}
                  >
                    <span className="text-lg shrink-0 mt-0.5">{typeIcon[n.type]}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-sm truncate ${!n.read ? "font-semibold" : "font-medium"}`}>
                          {n.title}
                        </p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(n.id);
                          }}
                          className="shrink-0 text-muted-foreground hover:text-destructive transition"
                        >
                          <X size={12} />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {n.message}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-1">{n.time}</p>
                    </div>
                    {!n.read && (
                      <span
                        className="h-2 w-2 rounded-full shrink-0 mt-1.5"
                        style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}
                      />
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2 border-t border-border/60 text-center">
              <button className="text-xs text-primary hover:underline">
                View all notifications
              </button>
            </div>
          </div>
        )}
      </div>

      <ThemeToggle />
    </header>
  );
}