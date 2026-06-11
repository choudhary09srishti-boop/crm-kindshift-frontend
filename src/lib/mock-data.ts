export const weeklyProgress = [
  { day: "Mon", done: 8, planned: 10 },
  { day: "Tue", done: 9, planned: 10 },
  { day: "Wed", done: 7, planned: 9 },
  { day: "Thu", done: 11, planned: 12 },
  { day: "Fri", done: 10, planned: 10 },
  { day: "Sat", done: 4, planned: 5 },
  { day: "Sun", done: 2, planned: 3 },
];

export const teamProductivity = [
  { week: "W1", productivity: 72, target: 80 },
  { week: "W2", productivity: 78, target: 80 },
  { week: "W3", productivity: 85, target: 80 },
  { week: "W4", productivity: 81, target: 80 },
  { week: "W5", productivity: 88, target: 85 },
  { week: "W6", productivity: 92, target: 85 },
];

export const departmentSplit = [
  { name: "Engineering", value: 42 },
  { name: "Sales", value: 28 },
  { name: "Marketing", value: 15 },
  { name: "Ops", value: 15 },
];

export const recentReports = [
  { id: "R-1042", title: "Sprint planning sync", status: "approved", date: "Today", author: "Alex Morgan" },
  { id: "R-1041", title: "Client onboarding — Acme", status: "pending", date: "Today", author: "Priya Shah" },
  { id: "R-1040", title: "Design review", status: "approved", date: "Yesterday", author: "Lee Park" },
  { id: "R-1039", title: "Q3 pipeline forecast", status: "rejected", date: "Yesterday", author: "Sara Kim" },
  { id: "R-1038", title: "Deployment notes", status: "approved", date: "2d ago", author: "Diego Ruiz" },
];

export const teamReports = [
  { name: "Priya Shah", role: "Engineer", submitted: 18, pending: 1, score: 94 },
  { name: "Lee Park", role: "Designer", submitted: 16, pending: 0, score: 91 },
  { name: "Sara Kim", role: "Sales", submitted: 14, pending: 2, score: 82 },
  { name: "Diego Ruiz", role: "Engineer", submitted: 19, pending: 0, score: 96 },
  { name: "Mira Chen", role: "Marketing", submitted: 12, pending: 3, score: 76 },
];

export const employees = [
  { id: "E-001", name: "Priya Shah", email: "priya@acme.io", dept: "Engineering", role: "Employee", status: "Active" },
  { id: "E-002", name: "Lee Park", email: "lee@acme.io", dept: "Design", role: "Employee", status: "Active" },
  { id: "E-003", name: "Sara Kim", email: "sara@acme.io", dept: "Sales", role: "Manager", status: "Active" },
  { id: "E-004", name: "Diego Ruiz", email: "diego@acme.io", dept: "Engineering", role: "Employee", status: "Active" },
  { id: "E-005", name: "Mira Chen", email: "mira@acme.io", dept: "Marketing", role: "Employee", status: "Inactive" },
  { id: "E-006", name: "Jordan Lee", email: "jordan@acme.io", dept: "Sales", role: "Manager", status: "Active" },
  { id: "E-007", name: "Taylor Quinn", email: "taylor@acme.io", dept: "Operations", role: "Admin", status: "Active" },
];

export const departments = [
  { id: "D-01", name: "Engineering", lead: "Diego Ruiz", members: 24, reports: 312 },
  { id: "D-02", name: "Sales", lead: "Jordan Lee", members: 18, reports: 241 },
  { id: "D-03", name: "Marketing", lead: "Mira Chen", members: 11, reports: 142 },
  { id: "D-04", name: "Design", lead: "Lee Park", members: 7, reports: 88 },
  { id: "D-05", name: "Operations", lead: "Taylor Quinn", members: 9, reports: 121 },
];

export const systemAnalytics = [
  { month: "Jan", reports: 320, users: 78 },
  { month: "Feb", reports: 380, users: 82 },
  { month: "Mar", reports: 410, users: 86 },
  { month: "Apr", reports: 470, users: 90 },
  { month: "May", reports: 512, users: 94 },
  { month: "Jun", reports: 588, users: 99 },
];

export const tasks = [
  { id: "T-201", title: "Refactor auth module", status: "in-progress", due: "Today", priority: "high" },
  { id: "T-202", title: "Write report for client demo", status: "todo", due: "Tomorrow", priority: "medium" },
  { id: "T-203", title: "Review PR #482", status: "in-progress", due: "Today", priority: "high" },
  { id: "T-204", title: "Sync with design team", status: "done", due: "Yesterday", priority: "low" },
  { id: "T-205", title: "Update sprint board", status: "todo", due: "Fri", priority: "medium" },
];
