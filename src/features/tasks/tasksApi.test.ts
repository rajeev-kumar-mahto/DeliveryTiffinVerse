import { beforeEach, describe, expect, it } from "vitest";
import { TASK_STORAGE_KEY, seedTasks, tasksMock } from "@/features/tasks/tasksApi";
import { countByStatus, filterTasks } from "@/features/tasks/types";

describe("tasksMock seed", () => {
  beforeEach(() => {
    localStorage.removeItem(TASK_STORAGE_KEY);
  });

  it("seeds 9 tasks across the 3 columns", () => {
    const tasks = tasksMock.list();
    expect(tasks).toHaveLength(9);
    expect(countByStatus(tasks)).toEqual({ todo: 3, doing: 3, done: 3 });
    expect(tasks.map((task) => task.id)).toEqual(seedTasks.map((task) => task.id));
  });

  it("moves a task between columns and persists the new status", () => {
    const moved = tasksMock.move("t-1", "doing");
    expect(moved.find((task) => task.id === "t-1")?.status).toBe("doing");
    expect(countByStatus(moved)).toEqual({ todo: 2, doing: 4, done: 3 });
    expect(tasksMock.list().find((task) => task.id === "t-1")?.status).toBe("doing");
  });

  it("creates, updates and deletes tasks", () => {
    const created = tasksMock.create({
      title: "Write changelog",
      description: "",
      assigneeId: "u-2",
      status: "todo",
      priority: "Low",
      dueDate: "2026-12-10",
    });
    expect(created).toHaveLength(10);
    const id = created.find((task) => task.title === "Write changelog")?.id;
    expect(id).toBeDefined();

    const updated = tasksMock.update(id!, { priority: "Urgent" });
    expect(updated.find((task) => task.id === id)?.priority).toBe("Urgent");

    const removed = tasksMock.remove(id!);
    expect(removed).toHaveLength(9);
    expect(removed.find((task) => task.id === id)).toBeUndefined();
  });
});

describe("filterTasks", () => {
  it("filters by priority", () => {
    const urgent = filterTasks(seedTasks, { assigneeId: "all", priority: "Urgent" });
    expect(urgent).toHaveLength(1);
    expect(urgent[0]?.title).toBe("Fix login redirect loop");

    const high = filterTasks(seedTasks, { assigneeId: "all", priority: "High" });
    expect(high).toHaveLength(3);
  });

  it("filters by assignee", () => {
    const ava = filterTasks(seedTasks, { assigneeId: "u-1", priority: "all" });
    expect(ava.map((task) => task.title).sort()).toEqual([
      "Dark-mode contrast pass on sidebar",
      "Rebuild reports export to XLSX",
    ]);
  });

  it("combines assignee and priority filters", () => {
    const rows = filterTasks(seedTasks, { assigneeId: "u-4", priority: "Medium" });
    expect(rows).toHaveLength(1);
    expect(rows[0]?.title).toBe("Migrate audit log to paginated table");
  });

  it("returns everything when both filters are 'all'", () => {
    expect(filterTasks(seedTasks, { assigneeId: "all", priority: "all" })).toHaveLength(9);
  });
});
