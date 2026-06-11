import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { useState, useEffect } from "react";
import { TopBar } from "@/components/topbar";
import { StatCard } from "@/components/dashboard/stat-card";
import { Section } from "@/components/dashboard/section";
import { TimeTracker } from "@/components/dashboard/time-tracker";
import {
  FileText, CheckCircle2, Clock, TrendingUp, Users, AlertTriangle,
  Building2, Activity, Zap,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  weeklyProgress, teamProductivity, departmentSplit, recentReports,
  teamReports, systemAnalytics,
} from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const Route = createFileRoute("/_authed/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Pulse CRM" }] }),
  component: Dashboard,
});

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function getTooltipStyle() {
  const isDark = document.documentElement.classList.contains("dark");
  return {
    background: isDark ? "#1e293b" : "#ffffff",
    border: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid #e2e8f0",
    borderRadius: 12,
    fontSize: 12,
    color: isDark ? "#ffffff" : "#0f172a",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
  };
}

function Dashboard() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <>
      <TopBar title="Dashboard" />
      <div className="p-4 sm:p-6 space-y-6">
        {user.role === "employee" && <EmployeeDashboard />}
        {user.role === "manager" && <ManagerDashboard />}
        {user.role === "admin" && <AdminDashboard />}
      </div>
    </>
  );
}

function EmployeeDashboard() {
  const tooltipStyle = getTooltipStyle();
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const [reportStatus, setReportStatus] = useState(
    localStorage.getItem("today-report") ? "Submitted" : "Not Submitted"
  );
  const [reportTime, setReportTime] = useState(
    localStorage.getItem("today-report-time") || "—"
  );
  const [trackerSeconds, setTrackerSeconds] = useState(
    parseInt(localStorage.getItem("time-tracker-today") || "0")
  );
  const [completedTasks, setCompletedTasks] = useState(0);
  const [pendingTasks, setPendingTasks] = useState(0);

  useEffect(() => {
    const loadData = () => {
      const report = localStorage.getItem("today-report");
      const reportT = localStorage.getItem("today-report-time");
      const tracker = localStorage.getItem("time-tracker-today");
      setReportStatus(report ? "Submitted" : "Not Submitted");
      setReportTime(reportT || "—");
      setTrackerSeconds(parseInt(tracker || "0"));
      try {
        const saved = localStorage.getItem("crm-tasks");
        if (saved) {
          const tasks = JSON.parse(saved);
          setCompletedTasks(tasks.filter((t: any) => t.status === "done").length);
          setPendingTasks(tasks.filter((t: any) => t.status !== "done").length);
        }
      } catch {}
    };
    loadData();
    const interval = setInterval(loadData, 2000);
    return () => clearInterval(interval);
  }, []);

  const formatHours = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${h}h ${m}m`;
  };

  const reportTrend = reportStatus === "Submitted" ? "up" : "down";
  const reportDelta = reportStatus === "Submitted" ? "On time" : "Pending submission";
  const productivityValue =
    completedTasks + pendingTasks === 0
      ? "0%"
      : `${Math.round((completedTasks / (completedTasks + pendingTasks)) * 100)}%`;

  return (
    <>
      <p className="text-sm text-muted-foreground -mt-2 mb-2">{today}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Today's report" value={reportStatus} delta={reportDelta} icon={CheckCircle2} trend={reportTrend as "up" | "down"} />
        <StatCard label="Completed tasks" value={completedTasks.toString()} delta="From your task list" icon={Zap} />
        <StatCard label="Pending tasks" value={pendingTasks.toString()} delta="From your task list" icon={Clock} trend="down" />
        <StatCard label="Productivity" value={productivityValue} delta="Based on task completion" icon={TrendingUp} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Section title="Work progress" description="Tasks done vs planned this week" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={weeklyProgress}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.7} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="planned" stroke="var(--chart-2)" fill="url(#g2)" strokeWidth={2} />
              <Area type="monotone" dataKey="done" stroke="var(--chart-1)" fill="url(#g1)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Section>

        <Section title="Today's status" description="Daily snapshot">
          <div className="space-y-3">
            {[
              { label: "Report submitted", value: reportTime, color: reportStatus === "Submitted" ? "bg-success" : "bg-muted" },
              { label: "Standup attended", value: "10:00 AM", color: "bg-accent" },
              { label: "Tasks in progress", value: pendingTasks.toString(), color: "bg-primary" },
              { label: "Hours logged", value: formatHours(trackerSeconds), color: "bg-warning" },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between rounded-xl bg-background/40 p-3 border border-border/60">
                <div className="flex items-center gap-2.5">
                  <span className={`h-2 w-2 rounded-full ${r.color}`} />
                  <span className="text-sm">{r.label}</span>
                </div>
                <span className="text-sm font-medium">{r.value}</span>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <TimeTracker />
        </div>
        <div className="lg:col-span-2">
          <RecentReportsTable />
        </div>
      </div>
    </>
  );
}

function ManagerDashboard() {
  const tooltipStyle = getTooltipStyle();
  const [trackerSeconds, setTrackerSeconds] = useState(
    parseInt(localStorage.getItem("time-tracker-today") || "0")
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTrackerSeconds(parseInt(localStorage.getItem("time-tracker-today") || "0"));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const formatHours = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${h}h ${m}m`;
  };

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Team productivity" value="88%" delta="+4% vs last week" icon={TrendingUp} />
        <StatCard label="Pending reports" value="6" delta="2 overdue" icon={AlertTriangle} trend="down" />
        <StatCard label="Overdue tasks" value="3" delta="-1 vs yesterday" icon={Clock} trend="down" />
        <StatCard label="Active members" value="12 / 14" delta="2 on leave" icon={Users} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Section title="Team performance" description="6-week productivity vs target" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={teamProductivity}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="week" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="productivity" stroke="var(--chart-1)" strokeWidth={3} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="target" stroke="var(--chart-2)" strokeWidth={2} strokeDasharray="4 4" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Section>

        <Section title="Department split" description="Reports by team">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={departmentSplit} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                {departmentSplit.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 mt-3">
            {departmentSplit.map((dept, i) => (
              <div key={dept.name} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="text-xs text-muted-foreground">{dept.name}</span>
                <span className="text-xs font-medium">{dept.value}</span>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <Section title="Team activity" description="Recent submissions by team member">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground tracking-wider">
              <tr className="text-left">
                <th className="py-2.5 pr-4">Member</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Submitted</th>
                <th className="py-2.5 pr-4">Pending</th>
                <th className="py-2.5 pr-4">Score</th>
              </tr>
            </thead>
            <tbody>
              {teamReports.map((m) => (
                <tr key={m.name} className="border-t border-border/60">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="h-7 w-7">
                        <AvatarFallback className="text-white text-[10px]" style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>
                          {m.name.split(" ").map((n) => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{m.name}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground">{m.role}</td>
                  <td className="py-3 pr-4">{m.submitted}</td>
                  <td className="py-3 pr-4">
                    {m.pending === 0
                      ? <Badge variant="secondary">All clear</Badge>
                      : <Badge className="bg-warning text-warning-foreground">{m.pending} pending</Badge>}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full" style={{ width: `${m.score}%`, background: "linear-gradient(135deg, #7c3aed, #2563eb)" }} />
                      </div>
                      <span className="text-xs font-medium tabular-nums">{m.score}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <TimeTracker />
        </div>
        <div className="lg:col-span-2">
          <Section title="Today's status" description="Manager snapshot">
            <div className="space-y-3">
              {[
                { label: "Hours logged today", value: formatHours(trackerSeconds), color: "bg-warning" },
                { label: "Reports reviewed", value: "2 / 6", color: "bg-primary" },
                { label: "Tasks assigned", value: "4", color: "bg-accent" },
                { label: "Pending feedback", value: "3", color: "bg-destructive" },
              ].map((r) => (
                <div key={r.label} className="flex items-center justify-between rounded-xl bg-background/40 p-3 border border-border/60">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2 w-2 rounded-full ${r.color}`} />
                    <span className="text-sm">{r.label}</span>
                  </div>
                  <span className="text-sm font-medium">{r.value}</span>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}

function AdminDashboard() {
  const tooltipStyle = getTooltipStyle();

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total employees" value="124" delta="+8 this month" icon={Users} />
        <StatCard label="Active users" value="118" delta="95% active" icon={Activity} />
        <StatCard label="Departments" value="5" delta="No change" icon={Building2} trend="flat" />
        <StatCard label="Reports / month" value="588" delta="+15% MoM" icon={FileText} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Section title="System analytics" description="Reports and active users over time" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={systemAnalytics}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="reports" fill="var(--chart-1)" radius={[8, 8, 0, 0]} />
              <Bar dataKey="users" fill="var(--chart-2)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Section>

        <Section title="User management" description="Quick overview">
          <div className="space-y-3">
            {[
              { label: "Admins", value: 4, color: "bg-primary" },
              { label: "Managers", value: 12, color: "bg-accent" },
              { label: "Employees", value: 108, color: "bg-success" },
              { label: "Pending invites", value: 6, color: "bg-warning" },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between rounded-xl bg-background/40 p-3 border border-border/60">
                <div className="flex items-center gap-2.5">
                  <span className={`h-2 w-2 rounded-full ${r.color}`} />
                  <span className="text-sm">{r.label}</span>
                </div>
                <span className="text-sm font-semibold tabular-nums">{r.value}</span>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <TimeTracker />
        </div>
        <div className="lg:col-span-2">
          <RecentReportsTable />
        </div>
      </div>
    </>
  );
}

function RecentReportsTable() {
  return (
    <Section title="Recent reports" description="Latest activity across your workspace">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs uppercase text-muted-foreground tracking-wider">
            <tr className="text-left">
              <th className="py-2.5 pr-4">Report</th>
              <th className="py-2.5 pr-4">Author</th>
              <th className="py-2.5 pr-4">Date</th>
              <th className="py-2.5 pr-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {recentReports.map((r) => (
              <tr key={r.id} className="border-t border-border/60">
                <td className="py-3 pr-4">
                  <div className="font-medium">{r.title}</div>
                  <div className="text-xs text-muted-foreground">{r.id}</div>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">{r.author}</td>
                <td className="py-3 pr-4 text-muted-foreground">{r.date}</td>
                <td className="py-3 pr-4">
                  <StatusBadge status={r.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    approved: "bg-success/15 text-success border-success/30",
    pending: "bg-warning/15 text-warning border-warning/40",
    rejected: "bg-destructive/15 text-destructive border-destructive/30",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${map[status] ?? ""}`}>
      {status}
    </span>
  );
}