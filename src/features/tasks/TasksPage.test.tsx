import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { TasksPage } from "@/features/tasks/TasksPage";
import { TASK_STORAGE_KEY } from "@/features/tasks/tasksApi";

describe("TasksPage", () => {
  beforeEach(() => {
    localStorage.removeItem(TASK_STORAGE_KEY);
  });

  it("renders seeded tasks with per-column counts", () => {
    render(<TasksPage />);
    expect(screen.getByRole("heading", { name: "Tasks" })).toBeInTheDocument();
    expect(screen.getByText("Draft Q4 release notes")).toBeInTheDocument();
    expect(screen.getByText("Fix login redirect loop")).toBeInTheDocument();
    expect(screen.getByText("Ship broadcast scheduling")).toBeInTheDocument();
    expect(screen.getByText(/Showing 9 of 9 tasks/)).toBeInTheDocument();
    expect(screen.getByText(/3 To do · 3 Doing · 3 Done/)).toBeInTheDocument();
  });

  it("filters by priority", () => {
    render(<TasksPage />);
    fireEvent.change(screen.getByLabelText("Filter by priority"), { target: { value: "Urgent" } });
    expect(screen.getByText("Fix login redirect loop")).toBeInTheDocument();
    expect(screen.queryByText("Draft Q4 release notes")).not.toBeInTheDocument();
    expect(screen.getByText(/Showing 1 of 9 tasks/)).toBeInTheDocument();
  });

  it("filters by assignee", () => {
    render(<TasksPage />);
    fireEvent.change(screen.getByLabelText("Filter by assignee"), { target: { value: "u-1" } });
    expect(screen.getByText("Rebuild reports export to XLSX")).toBeInTheDocument();
    expect(screen.queryByText("Draft Q4 release notes")).not.toBeInTheDocument();
  });

  it("creates a task through the modal", () => {
    render(<TasksPage />);
    fireEvent.click(screen.getByRole("button", { name: /New task/ }));
    fireEvent.change(screen.getByPlaceholderText("e.g. Review the onboarding checklist"), {
      target: { value: "Write changelog" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create task" }));
    expect(screen.getByText("Write changelog")).toBeInTheDocument();
    expect(screen.getByText(/Showing 10 of 10 tasks/)).toBeInTheDocument();
  });

  it("deletes a task only after confirming", () => {
    render(<TasksPage />);
    fireEvent.click(screen.getByRole("button", { name: "Delete Draft Q4 release notes" }));
    expect(screen.getByText("Delete task?")).toBeInTheDocument();
    expect(screen.getByText(/will be permanently deleted/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.queryByText("Draft Q4 release notes")).not.toBeInTheDocument();
    expect(screen.getByText(/Showing 8 of 8 tasks/)).toBeInTheDocument();
  });
});
