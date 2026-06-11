import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/topbar";
import { departments as initialDepartments } from "@/lib/mock-data";
import { Building2, Users, FileText, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/departments")({
  head: () => ({ meta: [{ title: "Departments — Pulse CRM" }] }),
  component: DepartmentsPage,
});

interface Department {
  id: string;
  name: string;
  lead: string;
  members: number;
  reports: number;
}

function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>(
    initialDepartments as Department[]
  );
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", lead: "" });

  const handleAdd = () => {
    if (!form.name || !form.lead) {
      toast.error("Please fill all fields");
      return;
    }
    setDepartments((prev) => [
      ...prev,
      {
        id: `D-${Date.now()}`,
        name: form.name,
        lead: form.lead,
        members: 0,
        reports: 0,
      },
    ]);
    setForm({ name: "", lead: "" });
    setShowAdd(false);
    toast.success("Department added successfully!");
  };

  const handleRemove = (id: string) => {
    setDepartments((prev) => prev.filter((d) => d.id !== id));
    toast.success("Department removed.");
  };

  return (
    <>
      <TopBar title="Departments" />
      <div className="p-4 sm:p-6 space-y-6">

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total Departments", value: departments.length, color: "text-primary" },
            { label: "Total Members", value: departments.reduce((a, d) => a + d.members, 0), color: "text-success" },
            { label: "Total Reports", value: departments.reduce((a, d) => a + d.reports, 0), color: "text-accent" },
          ].map((s) => (
            <div key={s.label} className="glass rounded-xl px-4 py-3 text-sm">
              <span className="text-muted-foreground">{s.label}: </span>
              <span className={`font-semibold ${s.color}`}>{s.value}</span>
            </div>
          ))}
        </div>

        {/* Add Department Form */}
        {showAdd && (
          <div className="glass rounded-2xl p-5 space-y-4 border border-primary/20">
            <p className="text-sm font-semibold">Add New Department</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Department Name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Engineering"
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Team Lead</Label>
                <Input
                  value={form.lead}
                  onChange={(e) => setForm({ ...form, lead: e.target.value })}
                  placeholder="John Doe"
                  className="bg-background/50"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleAdd}
                style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}
              >
                Add Department
              </Button>
              <Button variant="outline" onClick={() => setShowAdd(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Add Button */}
        <div className="flex justify-end">
          <Button
            onClick={() => setShowAdd(!showAdd)}
            style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}
            className="border-0 gap-1"
          >
            <Plus size={16} /> Add Department
          </Button>
        </div>

        {/* Department Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((d) => (
            <div
              key={d.id}
              className="glass rounded-2xl p-5 animate-fade-up transition hover:border-primary/30 border border-transparent relative group"
            >
              {/* Remove Button */}
              <button
                onClick={() => handleRemove(d.id)}
                className="absolute top-3 right-3 text-muted-foreground hover:text-destructive transition opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={14} />
              </button>

              {/* Icon */}
              <div
                className="rounded-xl p-2.5 w-fit"
                style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}
              >
                <Building2 className="h-5 w-5 text-white" />
              </div>

              {/* Info */}
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{d.name}</h3>
              <p className="text-xs text-muted-foreground">Lead: {d.lead}</p>

              {/* Stats */}
              <div className="mt-4 flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="h-3.5 w-3.5" />
                  <span className="font-medium text-foreground">{d.members}</span> members
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <FileText className="h-3.5 w-3.5" />
                  <span className="font-medium text-foreground">{d.reports}</span> reports
                </div>
              </div>

              {/* Department ID */}
              <div className="mt-3 text-[10px] text-muted-foreground">{d.id}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}