"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Task, TaskPriority } from "@/types/task";
import { useTaskStore } from "@/store/taskStore";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { Timestamp } from "firebase/firestore";
import { getFirebaseErrorMessage } from "@/lib/firebase/errors";
import { toast } from "sonner";
import { useState } from "react";

const formSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title is too long"),
  description: z.string().max(300).optional(),
  priority: z.enum(["High", "Medium", "Low"]),
  dueDate: z.date().nullable(),
});

type FormValues = z.infer<typeof formSchema>;

interface TaskFormProps {
  initialData?: Task;
  onSuccess?: () => void;
}

export function TaskForm({ initialData, onSuccess }: TaskFormProps) {
  const { addTask, updateTask } = useTaskStore();
  const { user } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      priority: initialData?.priority || "Medium",
      dueDate: initialData?.dueDate ? initialData.dueDate.toDate() : null,
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!user) return;
    setIsSubmitting(true);
    
    try {
      const dueDate = values.dueDate ? Timestamp.fromDate(values.dueDate) : null;
      
      if (initialData) {
        await updateTask(initialData.id, {
          title: values.title,
          description: values.description || "",
          priority: values.priority as TaskPriority,
          dueDate,
        });
        toast.success("Task Updated");
      } else {
        await addTask({
          title: values.title,
          description: values.description || "",
          priority: values.priority as TaskPriority,
          dueDate,
          completed: false,
          userId: user.uid,
        });
        toast.success("Task Created");
      }
      onSuccess?.();
    } catch (error) {
      toast.error(getFirebaseErrorMessage(error, "Unable to save task"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        
        {/* Seamless Title & Description Block */}
        <div className="flex flex-col rounded-xl border border-input bg-card/30 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all overflow-hidden">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="space-y-0">
                <FormControl>
                  <Input 
                    placeholder="Task title..." 
                    {...field} 
                    className="text-base font-medium border-0 shadow-none focus-visible:ring-0 focus-visible:border-0 rounded-none px-4 h-11 bg-transparent" 
                  />
                </FormControl>
                <FormMessage className="px-4 pb-2" />
              </FormItem>
            )}
          />
          
          <div className="h-px bg-border/50 w-full" />
          
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="space-y-0">
                <FormControl>
                  <textarea
                    placeholder="Description (optional)"
                    {...field}
                    className="min-h-20 w-full resize-none bg-transparent px-4 py-3 text-sm text-muted-foreground outline-none placeholder:text-muted-foreground/60"
                  />
                </FormControl>
                <FormMessage className="px-4 pb-2" />
              </FormItem>
            )}
          />
        </div>
        
        {/* Metadata Row (Priority & Date) */}
        <div className="flex flex-col gap-3">
          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem className="w-full space-y-0">
                <Select onValueChange={field.onChange} value={field.value || ""} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-9 w-full bg-card/30 hover:bg-accent/50 transition-colors border-dashed">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="High">High Priority</SelectItem>
                    <SelectItem value="Medium">Medium Priority</SelectItem>
                    <SelectItem value="Low">Low Priority</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dueDate"
            render={({ field }) => (
              <FormItem className="w-full space-y-0">
                <Popover>
                  <PopoverTrigger className="w-full">
                    <FormControl>
                      <div
                        className={cn(
                          "flex h-9 w-full items-center justify-between rounded-md border border-dashed border-input bg-card/30 px-3 py-2 text-sm transition-colors hover:bg-accent/50 cursor-pointer",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "MMM d, yyyy")
                        ) : (
                          <span>Due Date</span>
                        )}
                        <CalendarIcon className="ml-2 h-4 w-4 opacity-50" />
                      </div>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar
                      mode="single"
                      selected={field.value || undefined}
                      onSelect={field.onChange}
                    />
                    {field.value && (
                      <div className="p-3 border-t border-border">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="w-full text-destructive hover:text-destructive hover:bg-destructive/10 h-8" 
                          onClick={(e) => {
                            e.preventDefault();
                            field.onChange(null);
                          }}
                        >
                          Clear Date
                        </Button>
                      </div>
                    )}
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" className="w-full h-10 mt-2 font-medium" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            initialData ? "Save Changes" : "Create Task"
          )}
        </Button>
      </form>
    </Form>
  );
}
