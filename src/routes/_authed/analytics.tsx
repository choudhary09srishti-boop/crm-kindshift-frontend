import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/topbar";
import { Section } from "@/components/dashboard/section";
import { StatCard } from "@/components/dashboard/stat-card";
import { systemAnalytics, teamProductivity, departmentSplit, teamReports } from "@/lib/mock-data";
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { TrendingUp, FileText, Users, Clock } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authed/analytics")({
  head: () => ({ meta: [{ title: "Analytics — Pulse CRM" }] }),
  component: AnalyticsPage,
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

const hoursData = [
  { name: "Alex", hours: 7.5 },
  { name: "Priya", hours: 6.2 },
  { name: "Karthik", hours: 8.1 },
  { name: "Divya", hours: 4.3 },
  { name: "Jordan", hours: 7.8 },
];

function AnalyticsPage() {
  const tooltipStyle = getTooltipStyle();

  return (
    <>
      <TopBar title="Analytics" />
      <div className="p-4 sm:p-6 space-y-6">

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Reports" value="588" delta="+15% MoM" icon={FileText} />
          <StatCard label="Team Productivity" value="88%" delta="+4% vs last week" icon={TrendingUp} />
          <StatCard label="Active Members" value="12 / 14" delta="2 on leave" icon={Users} />
          <StatCard label="Avg Hours / Day" value="6.8h" delta="+0.3h vs last week" icon={Clock} />
        </div>

        <Section title="Reports volume" description="Last 6 months">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={systemAnalytics}>
              <defs>
                <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.7} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="reports" stroke="var(--chart-1)" fill="url(#ag)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Section>

        <div className="grid gap-4 lg:grid-cols-2">
          <Section title="Productivity trend" description="6-week trend vs target">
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

          <Section title="Department distribution" description="Active reports by team">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={departmentSplit} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {departmentSplit.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-3 mt-2">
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

        <Section title="Team hours today" description="Productive hours per member">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={hoursData}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="hours" radius={[8, 8, 0, 0]} fill="var(--chart-1)" />
            </BarChart>
          </ResponsiveContainer>
        </Section>

        <Section title="Team performance" description="Individual member stats">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-muted-foreground tracking-wider">
                <tr className="text-left">
                  <th className="py-2.5 pr-4">Member</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Reports</th>
                  <th className="py-2.5 pr-4">Pending</th>
                  <th className="py-2.5 pr-4">Score</th>
                  <th className="py-2.5 pr-4">Status</th>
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
                    <td className="py-3 pr-4 text-muted-foreground capitalize">{m.role}</td>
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
                    <td className="py-3 pr-4">
                      <Badge className={m.score >= 80 ? "bg-success/15 text-success border-success/30" : "bg-warning/15 text-warning border-warning/30"} variant="outline">
                        {m.score >= 80 ? "On track" : "Needs attention"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

      </div>
    </>
  );
}
