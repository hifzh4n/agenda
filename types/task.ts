import { Timestamp } from "firebase/firestore";

export type TaskPriority = "High" | "Medium" | "Low";

export type Task = {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: Timestamp | null;
  completed: boolean;
  order: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  userId: string;
};
