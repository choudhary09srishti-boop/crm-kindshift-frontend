import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/topbar";
import { Section } from "@/components/dashboard/section";
import { Checkbox } from "@/components/ui/checkbox";
import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, UserCheck, UserPlus } from "lucide-react";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authed/tasks")({
  head: () => ({ meta: [{ title: "Tasks — Pulse CRM" }] }),
  component: TasksPage,
});

const COLUMNS = [
  { key: "todo", label: "To do" },
  { key: "in-progress", label: "In progress" },
  { key: "done", label: "Done" },
] as const;

type Status = "todo" | "in-progress" | "done";
type Priority = "high" | "medium" | "low";
type Filter = "all" | "mine" | "assigned";

interface Task {
  id: string;
  title: string;
  status: Status;
  priority: Priority;
  due: string;
  assignedBy?: string;
  assignedTo?: string;
  isAssigned?: boolean;
}

const TEAM_MEMBERS = ["Alex Morgan", "Priya Shah", "Karthik Raja", "Divya Menon"];

const defaultTasks: Task[] = [
  { id: "T-001", title: "Submit daily report", status: "todo", priority: "high", due: "2024-01-15", isAssigned: false, assignedTo: "Alex Morgan" },
  { id: "T-002", title: "Review team reports", status: "in-progress", priority: "medium", due: "2024-01-15", isAssigned: false, assignedTo: "Alex Morgan" },
  { id: "T-003", title: "Update task status", status: "done", priority: "low", due: "2024-01-14", isAssigned: false, assignedTo: "Priya Shah" },
  { id: "T-004", title: "Fix login bug", status: "todo", priority: "high", due: "2024-01-16", isAssigned: false, assignedTo: "Karthik Raja" },
  { id: "T-005", title: "Dashboard UI review", status: "in-progress", priority: "medium", due: "2024-01-17", isAssigned: false, assignedTo: "Alex Morgan" },
  { id: "T-006", title: "Complete API documentation", status: "todo", priority: "high", due: "2024-01-18", isAssigned: true, assignedBy: "Jordan Lee", assignedTo: "Alex Morgan" },
  { id: "T-007", title: "Review pull request #42", status: "todo", priority: "medium", due: "2024-01-16", isAssigned: true, assignedBy: "Jordan Lee", assignedTo: "Alex Morgan" },
];

function isOverdue(due: string) {
  return new Date(due) < new Date(new Date().toDateString());
}

function loadTasks(): Task[] {
  try {
    const saved = localStorage.getItem("crm-tasks");
    if (saved) return JSON.parse(saved);
  } catch {}
  return defaultTasks;
}

function saveTasks(tasks: Task[]) {
  localStorage.setItem("crm-tasks", JSON.stringify(tasks));
}

function TasksPage() {
  const { user } = useAuth();
  const isManager = user?.role === "manager" || user?.role === "admin";
  return isManager ? <ManagerTasksView /> : <EmployeeTasksView />;
}

// ==================== EMPLOYEE VIEW ====================
function EmployeeTasksView() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [newTitle, setNewTitle] = useState("");
  const [newStatus, setNewStatus] = useState<Status>("todo");
  const [newPriority, setNewPriority] = useState<Priority>("medium");
  const [activeFilter, setActiveFilter] = useState<Filter>("all");

  useEffect(() => { saveTasks(tasks); }, [tasks]);

  const filteredTasks = useMemo(() => {
    const myTasks = tasks.filter((t) => t.assignedTo === "Alex Morgan");
    if (activeFilter === "mine") return myTasks.filter((t) => !t.isAssigned);
    if (activeFilter === "assigned") return myTasks.filter((t) => !!t.isAssigned);
    return myTasks;
  }, [tasks, activeFilter]);

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    setTasks((prev) => [
      ...prev,
      {
        id: `T-${Date.now()}`,
        title: newTitle,
        status: newStatus,
        priority: newPriority,
        due: new Date().toISOString().split("T")[0],
        isAssigned: false,
        assignedTo: "Alex Morgan",
      },
    ]);
    setNewTitle("");
  };

  const handleDelete = (id: string) => setTasks((prev) => prev.filter((t) => t.id !== id));
  const handleStatusToggle = (id: string) => setTasks((prev) => prev.map((t) => t.id === id ? { ...t, status: t.status === "done" ? "todo" : "done" } : t));
  const handleMoveStatus = (id: string, status: Status) => setTasks((prev) => prev.map((t) => t.id === id ? { ...t, status } : t));

  const myTasks = tasks.filter((t) => t.assignedTo === "Alex Morgan");

  return (
    <>
      <TopBar title="Tasks" />

      {/* Stats */}
      <div className="px-4 sm:px-6 pt-4 flex gap-3 flex-wrap">
        {[
          { label: "Total", value: myTasks.length, color: "" },
          { label: "My tasks", value: myTasks.filter((t) => !t.isAssigned).length, color: "" },
          { label: "Assigned", value: myTasks.filter((t) => !!t.isAssigned).length, color: "text-primary" },
          { label: "Done", value: myTasks.filter((t) => t.status === "done").length, color: "text-success" },
        ].map((s) => (
          <div key={s.label} className="glass rounded-xl px-4 py-2 text-sm">
            <span className="text-muted-foreground">{s.label}: </span>
            <span className={`font-semibold ${s.color}`}>{s.value}</span>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="px-4 sm:px-6 pt-3 flex gap-2 flex-wrap">
        {([
          { key: "all", label: "All Tasks" },
          { key: "mine", label: "My Tasks" },
          { key: "assigned", label: "Assigned to Me" },
        ] as { key: Filter; label: string }[]).map((f) => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${activeFilter === f.key ? "text-white" : "border border-border bg-background/40 text-muted-foreground hover:bg-accent/40"}`}
            style={activeFilter === f.key ? { background: "linear-gradient(135deg, #7c3aed, #2563eb)" } : {}}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Add Task */}
      <div className="px-4 sm:px-6 pt-3 flex gap-2 flex-wrap items-center">
        <Input placeholder="New task title..." value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="flex-1 min-w-[200px]" onKeyDown={(e) => e.key === "Enter" && handleAdd()} />
        <select value={newStatus} onChange={(e) => setNewStatus(e.target.value as Status)} className="border border-border rounded-md px-3 py-2 text-sm bg-background cursor-pointer h-10">
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select value={newPriority} onChange={(e) => setNewPriority(e.target.value as Priority)} className="border border-border rounded-md px-3 py-2 text-sm bg-background cursor-pointer h-10">
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <Button onClick={handleAdd} className="gap-1 h-10" style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>
          <Plus size={16} /> Add Task
        </Button>
      </div>

      {/* Task Columns */}
      <div className="p-4 sm:p-6 grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const items = filteredTasks.filter((t) => t.status === col.key);
          return (
            <Section key={col.key} title={col.label} description={`${items.length} tasks`}>
              <div className="space-y-2">
                {items.length === 0 && <div className="text-sm text-muted-foreground text-center py-4">No tasks</div>}
                {items.map((t) => (
                  <TaskCard
                    key={t.id}
                    task={t}
                    col={col.key}
                    isManager={false}
                    onToggle={() => handleStatusToggle(t.id)}
                    onMove={(s) => handleMoveStatus(t.id, s)}
                    onDelete={() => handleDelete(t.id)}
                  />
                ))}
              </div>
            </Section>
          );
        })}
      </div>
    </>
  );
}

// ==================== MANAGER VIEW ====================
function ManagerTasksView() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [newTitle, setNewTitle] = useState("");
  const [newStatus, setNewStatus] = useState<Status>("todo");
  const [newPriority, setNewPriority] = useState<Priority>("medium");
  const [newAssignee, setNewAssignee] = useState(TEAM_MEMBERS[0]);
  const [filterMember, setFilterMember] = useState("all");

  useEffect(() => { saveTasks(tasks); }, [tasks]);

  const filteredTasks = useMemo(() => {
    if (filterMember === "all") return tasks;
    return tasks.filter((t) => t.assignedTo === filterMember);
  }, [tasks, filterMember]);

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    setTasks((prev) => [
      ...prev,
      {
        id: `T-${Date.now()}`,
        title: newTitle,
        status: newStatus,
        priority: newPriority,
        due: new Date().toISOString().split("T")[0],
        isAssigned: true,
        assignedBy: user?.name || "Manager",
        assignedTo: newAssignee,
      },
    ]);
    setNewTitle("");
  };

  const handleDelete = (id: string) => setTasks((prev) => prev.filter((t) => t.id !== id));
  const handleStatusToggle = (id: string) => setTasks((prev) => prev.map((t) => t.id === id ? { ...t, status: t.status === "done" ? "todo" : "done" } : t));
  const handleMoveStatus = (id: string, status: Status) => setTasks((prev) => prev.map((t) => t.id === id ? { ...t, status } : t));

  return (
    <>
      <TopBar title="Tasks" />

      {/* Stats */}
      <div className="px-4 sm:px-6 pt-4 flex gap-3 flex-wrap">
        {[
          { label: "Total", value: tasks.length, color: "" },
          { label: "Assigned", value: tasks.filter((t) => t.isAssigned).length, color: "text-primary" },
          { label: "Done", value: tasks.filter((t) => t.status === "done").length, color: "text-success" },
          { label: "Overdue", value: tasks.filter((t) => isOverdue(t.due) && t.status !== "done").length, color: "text-destructive" },
        ].map((s) => (
          <div key={s.label} className="glass rounded-xl px-4 py-2 text-sm">
            <span className="text-muted-foreground">{s.label}: </span>
            <span className={`font-semibold ${s.color}`}>{s.value}</span>
          </div>
        ))}
      </div>

      {/* Filter by member */}
      <div className="px-4 sm:px-6 pt-3 flex gap-2 flex-wrap">
        {["all", ...TEAM_MEMBERS].map((m) => (
          <button
            key={m}
            onClick={() => setFilterMember(m)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition capitalize ${filterMember === m ? "text-white" : "border border-border bg-background/40 text-muted-foreground hover:bg-accent/40"}`}
            style={filterMember === m ? { background: "linear-gradient(135deg, #7c3aed, #2563eb)" } : {}}
          >
            {m === "all" ? "All Members" : m.split(" ")[0]}
          </button>
        ))}
      </div>

      {/* Assign Task */}
      <div className="px-4 sm:px-6 pt-3 flex gap-2 flex-wrap items-center">
        <Input placeholder="New task title..." value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="flex-1 min-w-[200px]" onKeyDown={(e) => e.key === "Enter" && handleAdd()} />
        <select value={newAssignee} onChange={(e) => setNewAssignee(e.target.value)} className="border border-border rounded-md px-3 py-2 text-sm bg-background cursor-pointer h-10">
          {TEAM_MEMBERS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select value={newStatus} onChange={(e) => setNewStatus(e.target.value as Status)} className="border border-border rounded-md px-3 py-2 text-sm bg-background cursor-pointer h-10">
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select value={newPriority} onChange={(e) => setNewPriority(e.target.value as Priority)} className="border border-border rounded-md px-3 py-2 text-sm bg-background cursor-pointer h-10">
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <Button onClick={handleAdd} className="gap-1 h-10" style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>
          <UserPlus size={16} /> Assign Task
        </Button>
      </div>

      {/* Task Columns */}
      <div className="p-4 sm:p-6 grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const items = filteredTasks.filter((t) => t.status === col.key);
          return (
            <Section key={col.key} title={col.label} description={`${items.length} tasks`}>
              <div className="space-y-2">
                {items.length === 0 && <div className="text-sm text-muted-foreground text-center py-4">No tasks</div>}
                {items.map((t) => (
                  <TaskCard
                    key={t.id}
                    task={t}
                    col={col.key}
                    isManager={true}
                    onToggle={() => handleStatusToggle(t.id)}
                    onMove={(s) => handleMoveStatus(t.id, s)}
                    onDelete={() => handleDelete(t.id)}
                  />
                ))}
              </div>
            </Section>
          );
        })}
      </div>
    </>
  );
}

// ==================== SHARED TASK CARD ====================
function TaskCard({ task: t, col, isManager, onToggle, onMove, onDelete }: {
  task: Task;
  col: string;
  isManager: boolean;
  onToggle: () => void;
  onMove: (s: Status) => void;
  onDelete: () => void;
}) {
  return (
    <div className={`rounded-xl border p-3 transition ${
      t.isAssigned ? "border-primary/40 bg-primary/5"
      : isOverdue(t.due) && t.status !== "done" ? "border-destructive/40 bg-destructive/5"
      : "border-border/60 bg-background/40 hover:border-primary/40"
    }`}>
      <div className="flex items-start gap-2">
        <Checkbox checked={t.status === "done"} onCheckedChange={onToggle} className="mt-0.5 cursor-pointer" />
        <div className="flex-1 min-w-0">
          {t.isAssigned && (
            <div className="flex items-center gap-1 mb-1">
              <UserCheck size={11} className="text-primary" />
              <span className="text-[10px] text-primary font-medium">
                {isManager ? `→ ${t.assignedTo}` : `Assigned by ${t.assignedBy}`}
              </span>
            </div>
          )}
          <div className={`text-sm font-medium ${t.status === "done" ? "line-through text-muted-foreground" : ""}`}>
            {t.title}
          </div>
          <div className={`text-[11px] mt-0.5 ${isOverdue(t.due) && t.status !== "done" ? "text-destructive font-medium" : "text-muted-foreground"}`}>
            {t.id} · Due {t.due}
            {isOverdue(t.due) && t.status !== "done" && " ⚠️ Overdue"}
          </div>
          <div className="flex gap-1 mt-2 flex-wrap">
            {COLUMNS.filter((c) => c.key !== col).map((c) => (
              <button key={c.key} onClick={() => onMove(c.key)} className="text-[10px] px-2 py-0.5 rounded-full border border-border/60 hover:bg-primary/10 transition">
                → {c.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1 items-end">
          <PriorityPill p={t.priority} />
          {(isManager || !t.isAssigned) && (
            <button onClick={onDelete} className="text-destructive hover:text-destructive/70 transition mt-1">
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function PriorityPill({ p }: { p: string }) {
  const map: Record<string, string> = {
    high: "bg-destructive/15 text-destructive border-destructive/30",
    medium: "bg-warning/15 text-warning border-warning/40",
    low: "bg-success/15 text-success border-success/30",
  };
  return (
    <span className={`text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded-full border ${map[p]}`}>
      {p}
    </span>
  );
}