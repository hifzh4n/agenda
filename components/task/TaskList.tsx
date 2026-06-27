"use client";

import { Task } from "@/types/task";
import { TaskCard } from "./TaskCard";
import { TaskCardSkeleton } from "./TaskCardSkeleton";
import { EmptyState } from "./EmptyState";

interface TaskListProps {
  tasks: Task[];
  isLoading?: boolean;
  error?: string | null;
  emptyMessage?: string;
}

export function TaskList({ tasks, isLoading, error, emptyMessage = "No tasks found" }: TaskListProps) {
  if (isLoading) {
    return (
      <div className="w-full">
        {[1, 2, 3].map((i) => (
          <TaskCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
        {error}
      </div>
    );
  }

  if (tasks.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="w-full">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
}
