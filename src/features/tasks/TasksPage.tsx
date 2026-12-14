import { useMemo, useState } from "react";
import { CalendarDays, Pencil, Plus, Trash2 } from "lucide-react";
import { KanbanBoard, type KanbanCard } from "@/components/ui/KanbanBoard";
import { Field, Modal } from "@/components/ui/Modal";
import { DeleteConfirmDialog } from "@/components/ui/overlays";
import { Button, Card, PageHeader } from "@/components/ui/primitives";
import { Avatar, Badge } from "@/components/ui/display";
import { useUiStore } from "@/lib/store/ui";
import { tasksMock } from "@/features/tasks/tasksApi";
import {
  ALL_TASKS_FILTER,
  PRIORITY_TONE,
  TASK_ASSIGNEES,
  TASK_PRIORITIES,
  assigneeName,
  countByStatus,
  filterTasks,
  isOverdue,
  statusTitle,
  tasksToColumns,
  type Task,
  type TaskFilters,
  type TaskPriority,
  type TaskStatus,
} from "@/features/tasks/types";

interface TaskForm {
  title: string;
  description: string;
  assigneeId: string;
  priority: TaskPriority;
  dueDate: string;
}

const emptyForm: TaskForm = {
  title: "",
  description: "",
  assigneeId: "u-1",
  priority: "Medium",
  dueDate: "",
};

function formFromTask(task: Task): TaskForm {
  return {
    title: task.title,
    description: task.description,
    assigneeId: task.assigneeId,
    priority: task.priority,
    dueDate: task.dueDate,
  };
}

function formatDueDate(dueDate: string): string {
  const parsed = new Date(`${dueDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dueDate;
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>(() => tasksMock.list());
  const [filters, setFilters] = useState<TaskFilters>(ALL_TASKS_FILTER);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const pushToast = useUiStore((state) => state.pushToast);

  const filtered = useMemo(() => filterTasks(tasks, filters), [tasks, filters]);
  const columns = useMemo(() => tasksToColumns(filtered), [filtered]);
  const counts = useMemo(() => countByStatus(tasks), [tasks]);
  const filtersActive = filters.assigneeId !== "all" || filters.priority !== "all";

  const openCreate = () => {
    setForm(emptyForm);
    setFormError("");
    setCreateOpen(true);
  };

  const openEdit = (task: Task) => {
    setForm(formFromTask(task));
    setFormError("");
    setEditing(task);
  };

  const handleSave = () => {
    const title = form.title.trim();
    if (!title) {
      setFormError("Task title is required.");
      return;
    }
    const input = { ...form, title, description: form.description.trim() };
    if (editing) {
      setTasks(tasksMock.update(editing.id, input));
      pushToast({ title: "Task updated", message: `${title} saved.`, variant: "success" });
      setEditing(null);
    } else {
      setTasks(tasksMock.create({ ...input, status: "todo" }));
      pushToast({ title: "Task created", message: `${title} added to To do.`, variant: "success" });
      setCreateOpen(false);
    }
  };

  const handleMove = (cardId: string, toColumnId: string) => {
    const status = toColumnId as TaskStatus;
    if (status !== "todo" && status !== "doing" && status !== "done") return;
    const task = tasks.find((entry) => entry.id === cardId);
    if (!task || task.status === status) return;
    setTasks(tasksMock.move(cardId, status));
    pushToast({ title: "Task moved", message: `${task.title} moved to ${statusTitle(status)}.`, variant: "info" });
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setTasks(tasksMock.remove(deleteTarget.id));
    pushToast({ title: "Task deleted", message: `${deleteTarget.title} deleted.`, variant: "danger" });
    setDeleteTarget(null);
  };

  const renderCard = (card: KanbanCard) => {
    const task = tasks.find((entry) => entry.id === card.id);
    const overdue = task ? isOverdue(task) : false;
    const priority = (card.priority ?? "Medium") as TaskPriority;
    return (
      <div>
        <div className="d-flex align-items-start justify-content-between gap-2">
          <span className="fw-medium">{card.title}</span>
          <span className="d-flex gap-1 flex-shrink-0">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary py-0 px-1"
              aria-label={`Edit ${card.title}`}
              onClick={() => task && openEdit(task)}
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger py-0 px-1"
              aria-label={`Delete ${card.title}`}
              onClick={() => task && setDeleteTarget(task)}
            >
              <Trash2 size={14} />
            </button>
          </span>
        </div>
        {card.description && <p className="text-muted small mb-0 mt-1">{card.description}</p>}
        <div className="d-flex flex-wrap align-items-center gap-1 mt-2">
          <Badge tone={PRIORITY_TONE[priority]}>{priority}</Badge>
          {overdue && <Badge tone="danger">Overdue</Badge>}
        </div>
        <div className="d-flex flex-wrap align-items-center gap-2 mt-2">
          <Avatar name={card.assignee ?? "Unassigned"} size={22} />
          <span className="small text-muted">{card.assignee ?? "Unassigned"}</span>
          {card.dueDate && (
            <span className={`small d-inline-flex align-items-center gap-1 ${overdue ? "text-danger" : "text-muted"}`}>
              <CalendarDays size={12} />
              {formatDueDate(card.dueDate)}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title="Tasks"
        subtitle="Drag tasks between columns to track work from To do to Done."
        actions={
          <Button onClick={openCreate}>
            <Plus size={16} className="me-1" /> New task
          </Button>
        }
      />

      <Card className="mb-3">
        <div className="d-flex flex-wrap align-items-end gap-2">
          <div>
            <label className="form-label mb-1" htmlFor="tasks-filter-assignee">
              Assignee
            </label>
            <select
              id="tasks-filter-assignee"
              className="form-select"
              aria-label="Filter by assignee"
              value={filters.assigneeId}
              onChange={(event) => setFilters({ ...filters, assigneeId: event.target.value })}
            >
              <option value="all">All assignees</option>
              {TASK_ASSIGNEES.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label mb-1" htmlFor="tasks-filter-priority">
              Priority
            </label>
            <select
              id="tasks-filter-priority"
              className="form-select"
              aria-label="Filter by priority"
              value={filters.priority}
              onChange={(event) => setFilters({ ...filters, priority: event.target.value })}
            >
              <option value="all">All priorities</option>
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>
          <Button variant="secondary" disabled={!filtersActive} onClick={() => setFilters(ALL_TASKS_FILTER)}>
            Clear filters
          </Button>
          <p className="text-muted small mb-0 ms-auto">
            Showing {filtered.length} of {tasks.length} tasks · {counts.todo} To do · {counts.doing} Doing · {counts.done} Done
          </p>
        </div>
      </Card>

      <KanbanBoard columns={columns} onMove={handleMove} renderCard={renderCard} hideAddForm scrollable />

      <Modal
        open={createOpen || editing !== null}
        title={editing ? `Edit task — ${editing.title}` : "New task"}
        onClose={() => {
          setCreateOpen(false);
          setEditing(null);
        }}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setCreateOpen(false);
                setEditing(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSave}>{editing ? "Save changes" : "Create task"}</Button>
          </>
        }
      >
        <Field label="Title" error={formError} required>
          <input
            className="form-control"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="e.g. Review the onboarding checklist"
            autoFocus
          />
        </Field>
        <Field label="Assignee">
          <select
            className="form-select"
            aria-label="Assignee"
            value={form.assigneeId}
            onChange={(event) => setForm({ ...form, assigneeId: event.target.value })}
          >
            {TASK_ASSIGNEES.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </Field>
        <div className="row g-3">
          <div className="col-6">
            <Field label="Priority">
              <select
                className="form-select"
                aria-label="Priority"
                value={form.priority}
                onChange={(event) => setForm({ ...form, priority: event.target.value as TaskPriority })}
              >
                {TASK_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="col-6">
            <Field label="Due date">
              <input
                type="date"
                className="form-control"
                aria-label="Due date"
                value={form.dueDate}
                onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
              />
            </Field>
          </div>
        </div>
        <Field label="Description">
          <textarea
            className="form-control"
            rows={3}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            placeholder="What needs to be done?"
          />
        </Field>
        <p className="text-muted small mb-0">
          New tasks start in To do{editing ? ` · Currently assigned to ${assigneeName(editing.assigneeId)}` : ""}.
        </p>
      </Modal>

      <DeleteConfirmDialog
        open={deleteTarget !== null}
        title="Delete task?"
        message={
          deleteTarget
            ? `"${deleteTarget.title}" will be permanently deleted. This cannot be undone.`
            : ""
        }
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
