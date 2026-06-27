"use client";

import { useMemo, useState } from "react";
import { useTaskStore } from "@/store/taskStore";
import { TaskList } from "@/components/task/TaskList";
import { motion } from "framer-motion";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

const dateKey = (date: Date) => format(date, "yyyy-MM-dd");

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { tasks, isLoading, error } = useTaskStore();

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const tasksByDate = useMemo(() => {
    return tasks.reduce<Record<string, typeof tasks>>((groups, task) => {
      if (!task.dueDate) return groups;

      const key = dateKey(task.dueDate.toDate());
      groups[key] = [...(groups[key] ?? []), task];
      return groups;
    }, {});
  }, [tasks]);

  const selectedDateTasks = useMemo(() => {
    if (!selectedDate) return [];
    return tasks.filter((task) => task.dueDate && isSameDay(task.dueDate.toDate(), selectedDate));
  }, [tasks, selectedDate]);

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const handleDateClick = (day: Date) => {
    setSelectedDate(day);
    setIsDrawerOpen(true);
  };

  return (
    <div className="flex flex-col pb-8 space-y-6">
      <div className="bg-card border border-border rounded-xl p-4 shadow-sm w-full">
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="p-2 hover:bg-accent rounded-full transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-semibold">{format(currentDate, "MMMM yyyy")}</h2>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="p-2 hover:bg-accent rounded-full transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
            <div key={day} className="text-center text-xs font-semibold text-muted-foreground">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const dayTasks = tasksByDate[dateKey(day)] ?? [];
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isDayToday = isToday(day);

            return (
              <button
                key={day.toString()}
                type="button"
                onClick={() => handleDateClick(day)}
                className={cn(
                  "min-h-[60px] p-1 border rounded-md transition-colors relative flex flex-col items-center text-left",
                  !isCurrentMonth ? "bg-muted/30 text-muted-foreground border-transparent" : "bg-background border-border hover:border-primary/50"
                )}
              >
                <span
                  className={cn(
                    "text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1",
                    isDayToday && "bg-primary/20 text-primary"
                  )}
                >
                  {format(day, "d")}
                </span>

                <span className="flex flex-col gap-1 mt-1 w-full overflow-hidden px-0.5">
                  {dayTasks.slice(0, 3).map((task) => (
                    <span
                      key={task.id}
                      className={cn(
                        "text-[9px] px-1 py-0.5 rounded-sm truncate w-full",
                        task.completed ? "bg-muted text-muted-foreground line-through" : "bg-primary text-primary-foreground font-medium"
                      )}
                    >
                      {task.title}
                    </span>
                  ))}
                  {dayTasks.length > 3 && (
                    <span className="text-[9px] text-muted-foreground font-medium text-center">
                      +{dayTasks.length - 3} more
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {isDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
          onClick={() => setIsDrawerOpen(false)}
        />
      )}

      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: isDrawerOpen ? 0 : "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border rounded-t-3xl shadow-2xl p-6 pt-4 h-[70vh] flex flex-col"
        style={{ pointerEvents: isDrawerOpen ? "auto" : "none" }}
      >
        <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-6" />
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">
            {selectedDate ? format(selectedDate, "EEEE, MMMM do") : "Tasks"}
          </h3>
          <button
            type="button"
            aria-label="Close calendar drawer"
            onClick={() => setIsDrawerOpen(false)}
            className="p-2 bg-muted rounded-full text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pb-20">
          <TaskList
            tasks={selectedDateTasks}
            isLoading={isLoading}
            error={error}
            emptyMessage="No tasks for this date."
          />
        </div>
      </motion.div>
    </div>
  );
}
