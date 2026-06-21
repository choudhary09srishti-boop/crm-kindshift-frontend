import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/topbar";
import { Building2, Users, Plus, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/_authed/departments")({
  head: () => ({ meta: [{ title: "Departments — Pulse CRM" }] }),
  component: DepartmentsPage,
});

interface Department {
  id: number;
  name: string;
}

const API = "http://127.0.0.1:8000";

function getToken() {
  const stored = localStorage.getItem("crm-user");
  return stored ? JSON.parse(stored).token : null;
}

function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "" });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await fetch(`${API}/departments/all`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setDepartments(data);
    } catch {
      toast.error("Failed to load departments");
    }
  };

  const handleAdd = async () => {
    if (!form.name) {
      toast.error("Please enter department name");
      return;
    }
    try {
      const res = await fetch(`${API}/departments/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ name: form.name }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.detail || "Failed to add department");
        return;
      }
      toast.success("Department added!");
      setForm({ name: "" });
      setShowAdd(false);
      fetchDepartments();
    } catch {
      toast.error("Server error");
    }
  };

  const handleRemove = async (id: number) => {
    try {
      const res = await fetch(`${API}/departments/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error();
      toast.success("Department removed.");
      fetchDepartments();
    } catch {
      toast.error("Failed to remove department");
    }
  };

  return (
    <>
      <TopBar title="Departments" />
      <div className="p-4 sm:p-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { label: "Total Departments", value: departments.length, color: "text-primary" },
          ].map((s) => (
            <div key={s.label} className="glass rounded-xl px-4 py-3 text-sm">
              <span className="text-muted-foreground">{s.label}: </span>
              <span className={`font-semibold ${s.color}`}>{s.value}</span>
            </div>
          ))}
        </div>

        {showAdd && (
          <div className="glass rounded-2xl p-5 space-y-4 border border-primary/20">
            <p className="text-sm font-semibold">Add New Department</p>
            <div className="space-y-1.5">
              <Label>Department Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ name: e.target.value })} placeholder="Engineering" className="bg-background/50" />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAdd} style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>Add Department</Button>
              <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <Button onClick={() => setShowAdd(!showAdd)} style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }} className="border-0 gap-1">
            <Plus size={16} /> Add Department
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((d) => (
            <div key={d.id} className="glass rounded-2xl p-5 transition hover:border-primary/30 border border-transparent relative group">
              <button onClick={() => handleRemove(d.id)} className="absolute top-3 right-3 text-muted-foreground hover:text-destructive transition opacity-0 group-hover:opacity-100">
                <Trash2 size={14} />
              </button>
              <div className="rounded-xl p-2.5 w-fit" style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{d.name}</h3>
              <div className="mt-3 text-[10px] text-muted-foreground">ID: {d.id}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
