import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/topbar";
import { Section } from "@/components/dashboard/section";
import { useAuth } from "@/lib/auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import {
  Mail,
  Building2,
  Shield,
  Calendar,
  Clock,
  FileText,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";

export const Route = createFileRoute("/_authed/profile")({
  head: () => ({ meta: [{ title: "Profile — Pulse CRM" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");

  const roleColor = {
    employee: "bg-success/15 text-success border-success/30",
    manager: "bg-warning/15 text-warning border-warning/30",
    admin: "bg-destructive/15 text-destructive border-destructive/30",
  }[user.role];

  const stats = [
    { label: "Reports Submitted", value: "24", icon: FileText },
    { label: "Tasks Completed", value: "18", icon: CheckCircle2 },
    { label: "Productivity", value: "92%", icon: TrendingUp },
    { label: "Hours Logged", value: "186h", icon: Clock },
  ];

  return (
    <>
      <TopBar title="Profile" />
      <div className="p-4 sm:p-6 space-y-6">

        {/* Profile Header Card */}
        <div className="glass rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Avatar */}
            <Avatar className="h-24 w-24 ring-4 ring-primary/20 shrink-0">
              <AvatarFallback
                className="text-white text-2xl font-bold"
                style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}
              >
                {initials}
              </AvatarFallback>
            </Avatar>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl font-bold">{user.name}</h2>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2">
                <Badge
                  className={`capitalize border ${roleColor}`}
                  variant="outline"
                >
                  <Shield size={11} className="mr-1" />
                  {user.role}
                </Badge>
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Building2 size={13} />
                  {user.department}
                </span>
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Mail size={13} />
                  {user.email}
                </span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-1 mt-2 text-xs text-muted-foreground">
                <Calendar size={12} />
                Member since January 2024
              </div>
            </div>

            {/* Edit Button */}
            <Button
              variant="outline"
              onClick={() => navigate({ to: "/settings" })}
              className="shrink-0"
            >
              Edit Profile
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    {s.label}
                  </p>
                  <p className="mt-2 text-3xl font-semibold">{s.value}</p>
                </div>
                <div
                  className="rounded-xl p-2.5"
                  style={{
                    background: "linear-gradient(135deg, #7c3aed, #2563eb)",
                    boxShadow: "0 0 12px rgba(124,58,237,0.4)",
                  }}
                >
                  <s.icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Activity */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Section title="Recent Activity" description="Your latest actions">
            <div className="space-y-3">
              {[
                { action: "Submitted daily report", time: "Today 9:42 AM", color: "bg-success" },
                { action: "Completed task: Fix login bug", time: "Today 11:00 AM", color: "bg-primary" },
                { action: "Replied to manager feedback", time: "Yesterday 3:30 PM", color: "bg-accent" },
                { action: "Added new task: API docs", time: "Yesterday 10:00 AM", color: "bg-warning" },
                { action: "Submitted weekly summary", time: "Mon 9:00 AM", color: "bg-success" },
              ].map((a, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl bg-background/40 p-3 border border-border/60">
                  <span className={`h-2 w-2 rounded-full shrink-0 ${a.color}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{a.action}</p>
                    <p className="text-xs text-muted-foreground">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Account Info" description="Your account details">
            <div className="space-y-3">
              {[
                { label: "Full Name", value: user.name },
                { label: "Email", value: user.email },
                { label: "Department", value: user.department },
                { label: "Role", value: user.role },
                { label: "Member Since", value: "January 2024" },
                { label: "Last Login", value: "Today" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-xl bg-background/40 p-3 border border-border/60"
                >
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className="text-sm font-medium capitalize">{item.value}</span>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}