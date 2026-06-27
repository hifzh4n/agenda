"use client";

import { Task } from "@/types/task";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { DueDate } from "./DueDate";
import { PriorityBadge } from "./PriorityBadge";
import { useTaskStore } from "@/store/taskStore";
import { useState } from "react";
import { TaskFormModal } from "./TaskFormModal";
import { Trash2, CheckCircle2, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { motion, useAnimation, PanInfo } from "framer-motion";
import { haptics } from "@/lib/haptics";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";

export function TaskCard({ task, hideDragHandle = false }: { task: Task, hideDragHandle?: boolean }) {
  const { toggleTaskCompletion, deleteTask } = useTaskStore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const controls = useAnimation();

  const handleToggle = async (checked: boolean) => {
    haptics.vibrate();
    await toggleTaskCompletion(task.id, checked);
  };

  const handleDeleteRequest = () => {
    haptics.vibrate();
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    haptics.success();
    await deleteTask(task.id);
    setIsDeleteDialogOpen(false);
    toast.success("Task Deleted");
  };

  const handleDragEnd = async (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 100;
    if (info.offset.x > threshold) {
      // Swiped right -> complete
      haptics.success();
      await toggleTaskCompletion(task.id, !task.completed);
      controls.start({ x: 0 });
    } else if (info.offset.x < -threshold) {
      handleDeleteRequest();
      controls.start({ x: 0 });
    } else {
      // Revert back to center
      controls.start({ x: 0 });
    }
  };

  return (
    <>
      <div className={cn("relative rounded-xl mb-3 overflow-hidden group", task.completed ? "opacity-60" : "opacity-100")}>
        {/* Background Actions */}
        <div className="absolute inset-0 flex items-center justify-between px-6 bg-zinc-900/50">
          <div className="flex items-center text-primary font-medium">
            <CheckCircle2 className="w-5 h-5 mr-2" />
            {task.completed ? "Undo" : "Complete"}
          </div>
          <div className="flex items-center text-destructive font-medium">
            Delete
            <Trash2 className="w-5 h-5 ml-2" />
          </div>
        </div>

        {/* Foreground Card */}
        <motion.div 
          drag={hideDragHandle ? false : "x"}
          dragDirectionLock
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={hideDragHandle ? 0 : 0.7}
          onDragEnd={handleDragEnd}
          animate={controls}
          whileDrag={{ scale: 0.98, cursor: "grabbing" }}
          className="relative flex items-start p-4 bg-card rounded-xl border border-border shadow-sm touch-pan-y"
        >
        <div className="pt-0.5 mr-3">
          <Checkbox 
            checked={task.completed} 
            onCheckedChange={handleToggle} 
            className="w-5 h-5 rounded-full border-muted-foreground/50 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
          />
        </div>
        
        <div className="flex-1 min-w-0" onClick={() => setIsEditModalOpen(true)}>
          <h3 className={cn("text-base font-medium truncate", task.completed && "line-through text-muted-foreground")}>
            {task.title}
          </h3>
          {task.description && (
            <p className="text-sm text-muted-foreground line-clamp-1 mt-0.5">
              {task.description}
            </p>
          )}
          <div className="flex items-center gap-3 mt-2">
            {task.dueDate && <DueDate date={task.dueDate} />}
            <PriorityBadge priority={task.priority} />
          </div>
        </div>

        <div className="ml-2">
          <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Open actions for ${task.title}`}
            className="p-2 -mr-2 text-muted-foreground hover:text-foreground outline-none cursor-pointer"
          >
            <MoreVertical className="w-5 h-5" />
          </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={() => setIsEditModalOpen(true)}>
                <Pencil className="w-4 h-4 mr-2" />
                Edit Task
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDeleteRequest} className="text-destructive focus:text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        </motion.div>
      </div>
      
      <TaskFormModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        task={task} 
      />

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete task?</DialogTitle>
            <DialogDescription>
              This will permanently delete &quot;{task.title}&quot;.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
