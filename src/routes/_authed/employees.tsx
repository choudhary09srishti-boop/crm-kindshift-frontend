import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/topbar";
import { Section } from "@/components/dashboard/section";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Plus, Search, Trash2, KeyRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/employees")({
  head: () => ({ meta: [{ title: "Employees — Pulse CRM" }] }),
  component: EmployeesPage,
});

interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
}

const API = "http://127.0.0.1:8000";

function getToken() {
  const stored = localStorage.getItem("crm-user");
  return stored ? JSON.parse(stored).token : null;
}

function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [q, setQ] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", department: "", role: "employee" });
  const [resetTarget, setResetTarget] = useState<Employee | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  useEffect(() => { fetchEmployees(); }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch(`${API}/employees/all`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error();
      setEmployees(await res.json());
    } catch {
      toast.error("Failed to load employees");
    }
  };

  const handleAdd = async () => {
    if (!form.name || !form.email || !form.password || !form.department) {
      toast.error("Please fill all fields");
      return;
    }
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) { const err = await res.json(); toast.error(err.detail || "Failed to add employee"); return; }
      toast.success("Employee added!");
      setForm({ name: "", email: "", password: "", department: "", role: "employee" });
      setShowAdd(false);
      fetchEmployees();
    } catch { toast.error("Server error"); }
  };

  const handleRemove = async (id: number) => {
    try {
      const res = await fetch(`${API}/employees/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error();
      toast.success("Employee removed.");
      fetchEmployees();
    } catch { toast.error("Failed to remove employee"); }
  };

  const handleRoleChange = async (id: number, role: string) => {
    try {
      const res = await fetch(`${API}/employees/${id}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) throw new Error();
      toast.success("Role updated.");
      fetchEmployees();
    } catch { toast.error("Failed to update role"); }
  };

  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (!resetTarget) return;
    setResetLoading(true);
    try {
      const res = await fetch(`${API}/employees/${resetTarget.id}/reset-password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ new_password: newPassword }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Password reset for ${resetTarget.name}`);
      setResetTarget(null);
      setNewPassword("");
    } catch { toast.error("Failed to reset password"); }
    finally { setResetLoading(false); }
  };

  const filtered = employees.filter((e) =>
    [e.name, e.email, e.department].some((s) => s?.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <>
      <TopBar title="Employees" />
      <div className="p-4 sm:p-6 space-y-6">

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total", value: employees.length, color: "text-primary" },
            { label: "Managers", value: employees.filter((e) => e.role === "manager").length, color: "text-accent" },
            { label: "Employees", value: employees.filter((e) => e.role === "employee").length, color: "text-success" },
          ].map((s) => (
            <div key={s.label} className="glass rounded-xl px-4 py-3 text-sm">
              <span className="text-muted-foreground">{s.label}: </span>
              <span className={`font-semibold ${s.color}`}>{s.value}</span>
            </div>
          ))}
        </div>

        {/* Reset Password Modal */}
        {resetTarget && (
          <div className="glass rounded-2xl p-5 space-y-4 border border-warning/30">
            <p className="text-sm font-semibold">Reset Password — {resetTarget.name}</p>
            <div className="space-y-1.5">
              <Label>New Password</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="bg-background/50"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleResetPassword} disabled={resetLoading} style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>
                {resetLoading ? "Resetting…" : "Reset Password"}
              </Button>
              <Button variant="outline" onClick={() => { setResetTarget(null); setNewPassword(""); }}>Cancel</Button>
            </div>
          </div>
        )}

        {/* Add Employee Form */}
        {showAdd && (
          <div className="glass rounded-2xl p-5 space-y-4 border border-primary/20">
            <p className="text-sm font-semibold">Add New Employee</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="John Doe" className="bg-background/50" />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="john@company.com" className="bg-background/50" />
              </div>
              <div className="space-y-1.5">
                <Label>Password</Label>
                <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password" className="bg-background/50" />
              </div>
              <div className="space-y-1.5">
                <Label>Department</Label>
                <Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="Engineering" className="bg-background/50" />
              </div>
              <div className="space-y-1.5">
                <Label>Role</Label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background">
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAdd} style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>Add Employee</Button>
              <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            </div>
          </div>
        )}

        {/* Employee Table */}
        <Section
          title="Employee directory"
          description={`${employees.length} members`}
          action={
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="pl-9 bg-background/50 w-56" />
              </div>
              <Button onClick={() => setShowAdd(!showAdd)} style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }} className="border-0">
                <Plus className="h-4 w-4 mr-1.5" /> Add
              </Button>
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-muted-foreground tracking-wider">
                <tr className="text-left">
                  <th className="py-2.5 pr-4">Employee</th>
                  <th className="py-2.5 pr-4">Department</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id} className="border-t border-border/60">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-white text-[10px] font-semibold" style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>
                            {e.name.split(" ").map((n) => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{e.name}</div>
                          <div className="text-xs text-muted-foreground">{e.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{e.department}</td>
                    <td className="py-3 pr-4">
                      <select value={e.role} onChange={(ev) => handleRoleChange(e.id, ev.target.value)} className="border border-border rounded-md px-2 py-1 text-xs bg-background cursor-pointer">
                        <option value="employee">Employee</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setResetTarget(e); setNewPassword(""); }} className="text-warning hover:text-warning/70 transition" title="Reset Password">
                          <KeyRound size={14} />
                        </button>
                        <button onClick={() => handleRemove(e.id)} className="text-destructive hover:text-destructive/70 transition" title="Delete Employee">
                          <Trash2 size={14} />
                        </button>
                      </div>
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