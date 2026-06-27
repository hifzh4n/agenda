"use client";

import { useTaskStore } from "@/store/taskStore";
import { useAuthStore } from "@/store/authStore";
import { TaskList } from "@/components/task/TaskList";
import { isFuture, isToday } from "date-fns";
import { useMemo } from "react";
import { CheckCircle2, CircleDashed, ListTodo } from "lucide-react";

const priorityWeight = { High: 3, Medium: 2, Low: 1 };

export default function HomePage() {
  const { tasks, isLoading, error } = useTaskStore();
  const { user } = useAuthStore();

  const activeTasks = useMemo(() => tasks.filter((task) => !task.completed), [tasks]);
  const completedTasksCount = tasks.filter((task) => task.completed).length;

  const todayTasks = useMemo(() => {
    return activeTasks
      .filter((task) => task.dueDate && isToday(task.dueDate.toDate()))
      .sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
  }, [activeTasks]);

  const upcomingTasks = useMemo(() => {
    return activeTasks
      .filter((task) => task.dueDate && isFuture(task.dueDate.toDate()) && !isToday(task.dueDate.toDate()))
      .sort((a, b) => {
        if (a.dueDate && b.dueDate) {
          return a.dueDate.toMillis() - b.dueDate.toMillis();
        }

        return 0;
      })
      .slice(0, 3);
  }, [activeTasks]);

  return (
    <div className="pb-8 space-y-8">
      <div>
        <h2 className="text-2xl font-bold">Hello, {user?.displayName || "User"}!</h2>
        <p className="text-muted-foreground mt-1">Here is your task summary.</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card border border-border p-4 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
          <ListTodo className="w-6 h-6 text-blue-500 mb-2" />
          <span className="text-2xl font-bold">{tasks.length}</span>
          <span className="text-xs text-muted-foreground font-medium mt-1">Total</span>
        </div>
        <div className="bg-card border border-border p-4 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
          <CircleDashed className="w-6 h-6 text-orange-500 mb-2" />
          <span className="text-2xl font-bold">{activeTasks.length}</span>
          <span className="text-xs text-muted-foreground font-medium mt-1">To Do</span>
        </div>
        <div className="bg-card border border-border p-4 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
          <CheckCircle2 className="w-6 h-6 text-green-500 mb-2" />
          <span className="text-2xl font-bold">{completedTasksCount}</span>
          <span className="text-xs text-muted-foreground font-medium mt-1">Done</span>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Today&apos;s Priorities</h3>
          <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded-full">
            {todayTasks.length} {todayTasks.length === 1 ? "task" : "tasks"}
          </span>
        </div>
        <TaskList
          tasks={todayTasks}
          isLoading={isLoading}
          error={error}
          emptyMessage="No tasks for today. Awesome!"
        />
      </div>

      {upcomingTasks.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Upcoming Next</h3>
          <TaskList
            tasks={upcomingTasks}
            isLoading={isLoading}
            error={error}
          />
        </div>
      )}
    </div>
  );
}
