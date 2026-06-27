import { format, isToday, isTomorrow, isYesterday } from "date-fns";
import { Timestamp } from "firebase/firestore";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function DueDate({ date }: { date: Timestamp | null }) {
  if (!date) return null;

  const jsDate = date.toDate();
  
  let dateText = "";
  if (isToday(jsDate)) {
    dateText = "Today";
  } else if (isTomorrow(jsDate)) {
    dateText = "Tomorrow";
  } else if (isYesterday(jsDate)) {
    dateText = "Yesterday";
  } else {
    dateText = format(jsDate, "MMM d");
  }

  const isPast = jsDate < new Date() && !isToday(jsDate);

  return (
    <div className={cn("flex items-center text-xs", isPast ? "text-destructive" : "text-muted-foreground")}>
      <CalendarIcon className="w-3 h-3 mr-1" />
      <span>{dateText}</span>
    </div>
  );
}
