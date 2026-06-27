"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, CircleDashed } from "lucide-react";
import { useTaskStore } from "@/store/taskStore";
import { DraggableTaskList } from "@/components/task/DraggableTaskList";
import { TaskList } from "@/components/task/TaskList";
import { cn } from "@/lib/utils";

type TaskView = "active" | "completed";

export default function TaskPage() {
  const { tasks, isLoading, error } = useTaskStore();
  const [view, setView] = useState<TaskView>("active");

  const activeTasks = useMemo(() => {
    return tasks.filter((task) => !task.completed);
  }, [tasks]);

  const completedTasks = useMemo(() => {
    return tasks.filter((task) => task.completed);
  }, [tasks]);

  return (
    <div className="pb-8 space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
        <button
          type="button"
          onClick={() => setView("active")}
          className={cn(
            "flex h-9 items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors",
            view === "active" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
          )}
        >
          <CircleDashed className="h-4 w-4" />
          Active
          <span className="text-xs text-muted-foreground">{activeTasks.length}</span>
        </button>
        <button
          type="button"
          onClick={() => setView("completed")}
          className={cn(
            "flex h-9 items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors",
            view === "completed" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
          )}
        >
          <CheckCircle2 className="h-4 w-4" />
          Done
          <span className="text-xs text-muted-foreground">{completedTasks.length}</span>
        </button>
      </div>

      {error ? (
        <TaskList tasks={[]} isLoading={false} error={error} />
      ) : view === "active" ? (
        <DraggableTaskList tasks={activeTasks} isLoading={isLoading} />
      ) : (
        <TaskList
          tasks={completedTasks}
          isLoading={isLoading}
          emptyMessage="No completed tasks yet."
        />
      )}
    </div>
  );
}
