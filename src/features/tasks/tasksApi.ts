import { logAudit } from "@/lib/audit";
import type { Task, TaskInput, TaskStatus } from "@/features/tasks/types";

export const TASK_STORAGE_KEY = "asb_tasks_v1";

export const seedTasks: Task[] = [
  { id: "t-1", title: "Draft Q4 release notes", description: "Summarise shipped features and fixes for the quarterly update.", assigneeId: "u-3", status: "todo", priority: "High", dueDate: "2026-11-28", createdAt: "2026-11-20T09:00:00.000Z" },
  { id: "t-2", title: "Fix login redirect loop", description: "Users with an expired session bounce between /login and /dashboard.", assigneeId: "u-4", status: "todo", priority: "Urgent", dueDate: "2026-11-25", createdAt: "2026-11-21T09:00:00.000Z" },
  { id: "t-3", title: "Review supplier onboarding docs", description: "Check the new supplier checklist against the compliance template.", assigneeId: "u-6", status: "todo", priority: "Low", dueDate: "2026-12-04", createdAt: "2026-11-22T09:00:00.000Z" },
  { id: "t-4", title: "Rebuild reports export to XLSX", description: "Replace the CSV-only export with a formatted workbook.", assigneeId: "u-1", status: "doing", priority: "High", dueDate: "2026-11-30", createdAt: "2026-11-18T09:00:00.000Z" },
  { id: "t-5", title: "Add password-strength meter to reset form", description: "Show live strength feedback on the reset-password page.", assigneeId: "u-5", status: "doing", priority: "Medium", dueDate: "2026-12-02", createdAt: "2026-11-19T09:00:00.000Z" },
  { id: "t-6", title: "Migrate audit log to paginated table", description: "Move the audit list onto the shared DataTable with server-side paging.", assigneeId: "u-4", status: "doing", priority: "Medium", dueDate: "2026-12-08", createdAt: "2026-11-23T09:00:00.000Z" },
  { id: "t-7", title: "Ship broadcast scheduling", description: "Scheduled broadcasts send on time; verified in staging.", assigneeId: "u-3", status: "done", priority: "Medium", dueDate: "2026-11-20", createdAt: "2026-11-10T09:00:00.000Z" },
  { id: "t-8", title: "Dark-mode contrast pass on sidebar", description: "Fix low-contrast nav labels in dark mode.", assigneeId: "u-1", status: "done", priority: "Low", dueDate: "2026-11-18", createdAt: "2026-11-09T09:00:00.000Z" },
  { id: "t-9", title: "Rotate webhook signing secret", description: "Issue a new signing secret and notify integrators.", assigneeId: "u-5", status: "done", priority: "High", dueDate: "2026-11-24", createdAt: "2026-11-12T09:00:00.000Z" },
];

function load(): Task[] {
  try {
    const raw = localStorage.getItem(TASK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Task[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fall through to seed
  }
  return seedTasks;
}

function save(rows: Task[]): void {
  try {
    localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(rows));
  } catch {
    // ignore
  }
}

export const tasksMock = {
  list(): Task[] {
    return load();
  },
  create(input: TaskInput): Task[] {
    const task: Task = { ...input, id: `t-${Date.now()}`, createdAt: new Date().toISOString() };
    const next = [task, ...load()];
    save(next);
    logAudit("Create", `Task — ${task.title}`);
    return next;
  },
  update(id: string, patch: Partial<TaskInput>): Task[] {
    const next = load().map((task) => (task.id === id ? { ...task, ...patch } : task));
    save(next);
    const updated = next.find((task) => task.id === id);
    if (updated) logAudit("Update", `Task — ${updated.title}`);
    return next;
  },
  move(id: string, status: TaskStatus): Task[] {
    const next = load().map((task) => (task.id === id ? { ...task, status } : task));
    save(next);
    const moved = next.find((task) => task.id === id);
    if (moved) logAudit("Move", `Task — ${moved.title} → ${status === "todo" ? "To do" : status === "doing" ? "Doing" : "Done"}`);
    return next;
  },
  remove(id: string): Task[] {
    const removed = load().find((task) => task.id === id);
    const next = load().filter((task) => task.id !== id);
    save(next);
    if (removed) logAudit("Delete", `Task — ${removed.title}`);
    return next;
  },
};
