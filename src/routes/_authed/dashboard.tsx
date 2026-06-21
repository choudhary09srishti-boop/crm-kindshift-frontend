import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { useState, useEffect } from "react";
import { TopBar } from "@/components/topbar";
import { StatCard } from "@/components/dashboard/stat-card";
import { Section } from "@/components/dashboard/section";
import { TimeTracker } from "@/components/dashboard/time-tracker";
import {
  FileText, CheckCircle2, Clock, TrendingUp, Users, AlertTriangle,
  Building2, Activity, BarChart2,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const Route = createFileRoute("/_authed/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Pulse CRM" }] }),
  component: Dashboard,
});

const API = "http://127.0.0.1:8000";

function getToken() {
  const stored = localStorage.getItem("crm-user");
  return stored ? JSON.parse(stored).token : null;
}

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

// Placeholder chart shown when no real data exists
const PLACEHOLDER_DATA = [
  { month: "Jan", reports: 0 },
  { month: "Feb", reports: 0 },
  { month: "Mar", reports: 0 },
  { month: "Apr", reports: 0 },
  { month: "May", reports: 0 },
  { month: "Jun", reports: 0 },
];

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
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
  const [reportStatus, setReportStatus] = useState(
    localStorage.getItem("today-report") ? "Submitted" : "Not Submitted"
  );
  const [reportTime, setReportTime] = useState(localStorage.getItem("today-report-time") || "—");
  const [trackerSeconds, setTrackerSeconds] = useState(parseInt(localStorage.getItem("time-tracker-today") || "0"));
  const [myReports, setMyReports] = useState<any[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setReportStatus(localStorage.getItem("today-report") ? "Submitted" : "Not Submitted");
      setReportTime(localStorage.getItem("today-report-time") || "—");
      setTrackerSeconds(parseInt(localStorage.getItem("time-tracker-today") || "0"));
    }, 2000);
    fetch(`${API}/reports/my-reports`, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then((r) => r.json()).then((d) => Array.isArray(d) && setMyReports(d)).catch(() => {});
    return () => clearInterval(interval);
  }, []);

  const formatHours = (s: number) => `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
  const reportTrend = reportStatus === "Submitted" ? "up" : "down";

  return (
    <>
      <p className="text-sm text-muted-foreground -mt-2 mb-2">{today}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Today's report" value={reportStatus} delta={reportStatus === "Submitted" ? "On time" : "Pending"} icon={CheckCircle2} trend={reportTrend as "up" | "down"} />
        <StatCard label="Total reports" value={myReports.length.toString()} delta="All time" icon={FileText} />
        <StatCard label="Pending reports" value={myReports.filter((r) => r.status === "pending").length.toString()} delta="Awaiting review" icon={Clock} trend="down" />
        <StatCard label="Hours logged" value={formatHours(trackerSeconds)} delta="Today" icon={TrendingUp} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Section title="Today's status" description="Daily snapshot" className="lg:col-span-1">
          <div className="space-y-3">
            {[
              { label: "Report submitted", value: reportTime, color: reportStatus === "Submitted" ? "bg-success" : "bg-muted" },
              { label: "Hours logged", value: formatHours(trackerSeconds), color: "bg-warning" },
              { label: "Reports this month", value: myReports.filter((r) => new Date(r.date).getMonth() === new Date().getMonth()).length.toString(), color: "bg-primary" },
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

        <Section title="My recent reports" description="Latest submissions" className="lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-muted-foreground tracking-wider">
                <tr className="text-left">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Work Done</th>
                  <th className="py-2.5 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {myReports.length === 0 ? (
                  <tr><td colSpan={3} className="py-6 text-center text-sm text-muted-foreground">No reports yet.</td></tr>
                ) : (
                  myReports.slice(0, 5).map((r) => (
                    <tr key={r.id} className="border-t border-border/60">
                      <td className="py-3 pr-4 text-muted-foreground">{r.date}</td>
                      <td className="py-3 pr-4">{r.work_done?.slice(0, 40)}...</td>
                      <td className="py-3 pr-4"><StatusBadge status={r.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Section>
      </div>

      <div className="lg:col-span-1">
        <TimeTracker />
      </div>
    </>
  );
}

function ManagerDashboard() {
  const [reports, setReports] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [trackerSeconds, setTrackerSeconds] = useState(parseInt(localStorage.getItem("time-tracker-today") || "0"));

  useEffect(() => {
    const token = getToken();
    fetch(`${API}/reports/team`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => Array.isArray(d) && setReports(d)).catch(() => {});
    fetch(`${API}/employees/all`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => Array.isArray(d) && setEmployees(d)).catch(() => {});
    const interval = setInterval(() => {
      setTrackerSeconds(parseInt(localStorage.getItem("time-tracker-today") || "0"));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const formatHours = (s: number) => `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
  const pending = reports.filter((r) => r.status === "pending").length;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total reports" value={reports.length.toString()} delta="All time" icon={FileText} />
        <StatCard label="Pending reports" value={pending.toString()} delta="Awaiting review" icon={AlertTriangle} trend="down" />
        <StatCard label="Total members" value={employees.length.toString()} delta="Registered" icon={Users} />
        <StatCard label="Hours logged" value={formatHours(trackerSeconds)} delta="Today" icon={Clock} />
      </div>

      <Section title="Team activity" description="Recent report submissions">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground tracking-wider">
              <tr className="text-left">
                <th className="py-2.5 pr-4">Member</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Work Done</th>
                <th className="py-2.5 pr-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {reports.length === 0 ? (
                <tr><td colSpan={4} className="py-6 text-center text-sm text-muted-foreground">No reports submitted yet.</td></tr>
              ) : (
                reports.slice(0, 10).map((r) => {
                  const emp = employees.find((e) => e.id === r.user_id);
                  return (
                    <tr key={r.id} className="border-t border-border/60">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="text-white text-[10px]" style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>
                              {emp?.name?.split(" ").map((n: string) => n[0]).join("") || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <span>{emp?.name || `User ${r.user_id}`}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">{r.date}</td>
                      <td className="py-3 pr-4">{r.work_done?.slice(0, 40)}...</td>
                      <td className="py-3 pr-4"><StatusBadge status={r.status} /></td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Section>

      <TimeTracker />
    </>
  );
}

function AdminDashboard() {
  const tooltipStyle = getTooltipStyle();
  const [reports, setReports] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);

  useEffect(() => {
    const token = getToken();
    fetch(`${API}/reports/team`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => Array.isArray(d) && setReports(d)).catch(() => {});
    fetch(`${API}/employees/all`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => Array.isArray(d) && setEmployees(d)).catch(() => {});
    fetch(`${API}/departments/all`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => Array.isArray(d) && setDepartments(d)).catch(() => {});
  }, []);

  const admins = employees.filter((e) => e.role === "admin").length;
  const managers = employees.filter((e) => e.role === "manager").length;
  const emps = employees.filter((e) => e.role === "employee").length;

  const reportsByMonth: Record<string, number> = {};
  reports.forEach((r) => {
    const month = new Date(r.date).toLocaleString("default", { month: "short" });
    reportsByMonth[month] = (reportsByMonth[month] || 0) + 1;
  });
  const chartData = Object.entries(reportsByMonth).map(([month, count]) => ({ month, reports: count }));
  const hasData = chartData.length > 0;
  const displayData = hasData ? chartData : PLACEHOLDER_DATA;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total employees" value={employees.length.toString()} delta="Registered users" icon={Users} />
        <StatCard label="Total reports" value={reports.length.toString()} delta="All time" icon={FileText} />
        <StatCard label="Departments" value={departments.length.toString()} delta="Active" icon={Building2} />
        <StatCard label="Pending reports" value={reports.filter((r) => r.status === "pending").length.toString()} delta="Awaiting review" icon={Activity} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Section title="Reports over time" description={hasData ? "Monthly report volume" : "Waiting for first submissions"} className="lg:col-span-2">
          <div className="relative">
            {!hasData && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10 gap-2">
                <BarChart2 size={36} className="text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">Chart will populate as reports come in</p>
              </div>
            )}
            <div className={!hasData ? "opacity-20 pointer-events-none" : ""}>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={displayData} style={{ background: "transparent" }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: "rgba(124,58,237,0.08)" }}
                    content={({ active, payload }) =>
                      active && payload && payload.length && hasData ? (
                        <div style={tooltipStyle} className="px-3 py-2">
                          <p className="font-medium">{payload[0].payload.month}</p>
                          <p>{payload[0].value} reports</p>
                        </div>
                      ) : null
                    }
                  />
                  <Bar dataKey="reports" radius={[8, 8, 0, 0]}>
                    {displayData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={hasData ? "var(--chart-1)" : "var(--border)"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Section>

        <Section title="User management" description="Quick overview">
          <div className="space-y-3">
            {[
              { label: "Admins", value: admins, color: "bg-primary" },
              { label: "Managers", value: managers, color: "bg-accent" },
              { label: "Employees", value: emps, color: "bg-success" },
              { label: "Departments", value: departments.length, color: "bg-warning" },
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

      <Section title="Recent reports" description="Latest activity">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground tracking-wider">
              <tr className="text-left">
                <th className="py-2.5 pr-4">Employee</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Work Done</th>
                <th className="py-2.5 pr-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {reports.length === 0 ? (
                <tr><td colSpan={4} className="py-6 text-center text-sm text-muted-foreground">No reports yet.</td></tr>
              ) : (
                reports.slice(0, 5).map((r) => {
                  const emp = employees.find((e) => e.id === r.user_id);
                  return (
                    <tr key={r.id} className="border-t border-border/60">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="text-white text-[10px]" style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>
                              {emp?.name?.split(" ").map((n: string) => n[0]).join("") || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <span>{emp?.name || `User ${r.user_id}`}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">{r.date}</td>
                      <td className="py-3 pr-4">{r.work_done?.slice(0, 40)}...</td>
                      <td className="py-3 pr-4"><StatusBadge status={r.status} /></td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Section>

      <TimeTracker />
    </>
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