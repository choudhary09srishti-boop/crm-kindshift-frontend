import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/topbar";
import { Section } from "@/components/dashboard/section";
import { StatCard } from "@/components/dashboard/stat-card";
import { useState, useEffect } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { TrendingUp, FileText, Users, Clock } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authed/analytics")({
  head: () => ({ meta: [{ title: "Analytics — Pulse CRM" }] }),
  component: AnalyticsPage,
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

function AnalyticsPage() {
  const tooltipStyle = getTooltipStyle();
  const [reports, setReports] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  useEffect(() => {
    const token = getToken();
    fetch(`${API}/reports/team`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then(setReports).catch(() => {});
    fetch(`${API}/employees/all`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then(setEmployees).catch(() => {});
  }, []);

  const pendingReports = reports.filter((r) => r.status === "pending").length;

  const reportsByDate: Record<string, number> = {};
  reports.forEach((r) => {
    const month = new Date(r.date).toLocaleString("default", { month: "short" });
    reportsByDate[month] = (reportsByDate[month] || 0) + 1;
  });
  const chartData = Object.entries(reportsByDate).map(([month, count]) => ({ month, reports: count }));

  return (
    <>
      <TopBar title="Analytics" />
      <div className="p-4 sm:p-6 space-y-6">

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Reports" value={reports.length.toString()} delta="All time" icon={FileText} />
          <StatCard label="Pending Reports" value={pendingReports.toString()} delta="Awaiting review" icon={Clock} />
          <StatCard label="Total Employees" value={employees.length.toString()} delta="Registered users" icon={Users} />
          <StatCard label="Completion Rate" value={reports.length > 0 ? `${Math.round(((reports.length - pendingReports) / reports.length) * 100)}%` : "0%"} delta="Reports reviewed" icon={TrendingUp} />
        </div>

        <Section title="Reports volume" description="Reports submitted over time">
          {chartData.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
              No report data yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300} style={{ background: "transparent" }}>
              <AreaChart data={chartData} style={{ background: "transparent" }}>
                <defs>
                  <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.7} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
                  content={({ active, payload }) =>
                    active && payload && payload.length ? (
                      <div style={tooltipStyle} className="px-3 py-2">
                        <p className="font-medium">{payload[0].payload.month}</p>
                        <p>{payload[0].value} reports</p>
                      </div>
                    ) : null
                  }
                />
                <Area type="monotone" dataKey="reports" stroke="var(--chart-1)" fill="url(#ag)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Section>

        <Section title="Team performance" description="All registered members">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-muted-foreground tracking-wider">
                <tr className="text-left">
                  <th className="py-2.5 pr-4">Member</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Department</th>
                  <th className="py-2.5 pr-4">Reports</th>
                </tr>
              </thead>
              <tbody>
                {employees.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-sm text-muted-foreground">No employees yet.</td>
                  </tr>
                ) : (
                  employees.map((e) => {
                    const empReports = reports.filter((r) => r.user_id === e.id).length;
                    return (
                      <tr key={e.id} className="border-t border-border/60">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2.5">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="text-white text-[10px]" style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>
                                {e.name.split(" ").map((n: string) => n[0]).join("")}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{e.name}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-muted-foreground">{e.email}</td>
                        <td className="py-3 pr-4 capitalize">{e.role}</td>
                        <td className="py-3 pr-4 text-muted-foreground">{e.department || "—"}</td>
                        <td className="py-3 pr-4">
                          <Badge variant="outline">{empReports} reports</Badge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Section>

      </div>
    </>
  );
}