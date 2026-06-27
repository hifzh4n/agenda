import { Badge } from "@/components/ui/badge";
import { TaskPriority } from "@/types/task";

const priorityStyles: Record<TaskPriority, string> = {
  High: "bg-red-500/10 text-red-500 hover:bg-red-500/20",
  Medium: "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20",
  Low: "bg-green-500/10 text-green-500 hover:bg-green-500/20",
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <Badge variant="outline" className={`${priorityStyles[priority]} border-none font-medium text-[10px] px-2 py-0.5`}>
      {priority}
    </Badge>
  );
}
