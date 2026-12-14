import type { KanbanColumn } from "@/components/ui/KanbanBoard";

export type TaskStatus = "todo" | "doing" | "done";
export type TaskPriority = "Low" | "Medium" | "High" | "Urgent";

export interface Task {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  createdAt: string;
}

export type TaskInput = Omit<Task, "id" | "createdAt">;

export const TASK_STATUSES: { id: TaskStatus; title: string }[] = [
  { id: "todo", title: "To do" },
  { id: "doing", title: "Doing" },
  { id: "done", title: "Done" },
];

export const TASK_PRIORITIES: TaskPriority[] = ["Low", "Medium", "High", "Urgent"];

export const PRIORITY_TONE: Record<TaskPriority, "secondary" | "info" | "warning" | "danger"> = {
  Low: "secondary",
  Medium: "info",
  High: "warning",
  Urgent: "danger",
};

/** Core mock users (ids/names mirror the seed users in src/mocks/mockApi.ts). */
export const TASK_ASSIGNEES: { id: string; name: string }[] = [
  { id: "u-1", name: "Ava Admin" },
  { id: "u-2", name: "Ben Viewer" },
  { id: "u-3", name: "Cara Manager" },
  { id: "u-4", name: "Dev Editor" },
  { id: "u-5", name: "Eli Support" },
  { id: "u-6", name: "Fay Analyst" },
];

export function assigneeName(assigneeId: string): string {
  return TASK_ASSIGNEES.find((user) => user.id === assigneeId)?.name ?? "Unassigned";
}

export function statusTitle(status: TaskStatus): string {
  return TASK_STATUSES.find((entry) => entry.id === status)?.title ?? status;
}

export function isOverdue(task: Task, today = new Date()): boolean {
  if (task.status === "done" || !task.dueDate) return false;
  return task.dueDate < today.toISOString().slice(0, 10);
}

export interface TaskFilters {
  assigneeId: string;
  priority: string;
}

export const ALL_TASKS_FILTER: TaskFilters = { assigneeId: "all", priority: "all" };

export function filterTasks(tasks: Task[], filters: TaskFilters): Task[] {
  return tasks.filter(
    (task) =>
      (filters.assigneeId === "all" || task.assigneeId === filters.assigneeId) &&
      (filters.priority === "all" || task.priority === filters.priority),
  );
}

export function countByStatus(tasks: Task[]): Record<TaskStatus, number> {
  const counts: Record<TaskStatus, number> = { todo: 0, doing: 0, done: 0 };
  for (const task of tasks) counts[task.status] += 1;
  return counts;
}

export function tasksToColumns(tasks: Task[]): KanbanColumn[] {
  return TASK_STATUSES.map((status) => ({
    id: status.id,
    title: status.title,
    cards: tasks
      .filter((task) => task.status === status.id)
      .map((task) => ({
        id: task.id,
        title: task.title,
        tag: task.priority,
        assignee: assigneeName(task.assigneeId),
        priority: task.priority,
        dueDate: task.dueDate,
        description: task.description,
      })),
  }));
}
