import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/topbar";
import { Section } from "@/components/dashboard/section";
import { employees as initialEmployees } from "@/lib/mock-data";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Search, Trash2, UserCog } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/employees")({
  head: () => ({ meta: [{ title: "Employees — Pulse CRM" }] }),
  component: EmployeesPage,
});

interface Employee {
  id: string;
  name: string;
  email: string;
  dept: string;
  role: string;
  status: string;
}

function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees as Employee[]);
  const [q, setQ] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", dept: "", role: "employee" });

  const filtered = employees.filter((e) =>
    [e.name, e.email, e.dept].some((s) => s.toLowerCase().includes(q.toLowerCase()))
  );

  const handleAdd = () => {
    if (!form.name || !form.email || !form.dept) {
      toast.error("Please fill all fields");
      return;
    }
    setEmployees((prev) => [
      ...prev,
      {
        id: `E-${Date.now()}`,
        name: form.name,
        email: form.email,
        dept: form.dept,
        role: form.role,
        status: "Active",
      },
    ]);
    setForm({ name: "", email: "", dept: "", role: "employee" });
    setShowAdd(false);
    toast.success("Employee added successfully!");
  };

  const handleRemove = (id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    toast.success("Employee removed.");
  };

  const handleRoleChange = (id: string, role: string) => {
    setEmployees((prev) => prev.map((e) => e.id === id ? { ...e, role } : e));
    toast.success("Role updated.");
  };

  const handleStatusToggle = (id: string) => {
    setEmployees((prev) => prev.map((e) => e.id === id ? { ...e, status: e.status === "Active" ? "Inactive" : "Active" } : e));
  };

  return (
    <>
      <TopBar title="Employees" />
      <div className="p-4 sm:p-6 space-y-6">

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            { label: "Total", value: employees.length, color: "text-primary" },
            { label: "Active", value: employees.filter((e) => e.status === "Active").length, color: "text-success" },
            { label: "Inactive", value: employees.filter((e) => e.status !== "Active").length, color: "text-muted-foreground" },
            { label: "Departments", value: [...new Set(employees.map((e) => e.dept))].length, color: "text-accent" },
          ].map((s) => (
            <div key={s.label} className="glass rounded-xl px-4 py-3 text-sm">
              <span className="text-muted-foreground">{s.label}: </span>
              <span className={`font-semibold ${s.color}`}>{s.value}</span>
            </div>
          ))}
        </div>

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
                <Label>Department</Label>
                <Input value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value })} placeholder="Engineering" className="bg-background/50" />
              </div>
              <div className="space-y-1.5">
                <Label>Role</Label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
                >
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAdd} style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>
                Add Employee
              </Button>
              <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            </div>
          </div>
        )}

        {/* Employee Table */}
        <Section
          title="Employee directory"
          description={`${employees.length} members across ${[...new Set(employees.map((e) => e.dept))].length} departments`}
          action={
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="pl-9 bg-background/50 w-56" />
              </div>
              <Button
                onClick={() => setShowAdd(!showAdd)}
                style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}
                className="border-0"
              >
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
                  <th className="py-2.5 pr-4">Status</th>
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
                    <td className="py-3 pr-4 text-muted-foreground">{e.dept}</td>
                    <td className="py-3 pr-4">
                      <select
                        value={e.role}
                        onChange={(ev) => handleRoleChange(e.id, ev.target.value)}
                        className="border border-border rounded-md px-2 py-1 text-xs bg-background cursor-pointer"
                      >
                        <option value="employee">Employee</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-3 pr-4">
                      <button onClick={() => handleStatusToggle(e.id)}>
                        <span className={`text-xs font-medium ${e.status === "Active" ? "text-success" : "text-muted-foreground"}`}>
                          ● {e.status}
                        </span>
                      </button>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleRemove(e.id)}
                          className="text-destructive hover:text-destructive/70 transition"
                        >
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