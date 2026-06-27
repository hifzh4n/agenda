import { create } from 'zustand';
import { Task } from '@/types/task';
import { db } from '@/lib/firebase/config';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  orderBy,
  limit,
  writeBatch
} from 'firebase/firestore';

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  subscribeToTasks: (userId: string) => () => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'order'>) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskCompletion: (id: string, completed: boolean) => Promise<void>;
  reorderTasks: (reorderedTasks: Task[]) => Promise<void>;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  isLoading: true,
  error: null,

  subscribeToTasks: (userId: string) => {
    set({ isLoading: true, error: null });
    
    let activeTasks: Task[] = [];
    let completedTasks: Task[] = [];

    const updateState = () => {
      const merged = [...activeTasks, ...completedTasks];
      merged.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.order - b.order;
      });
      set({ tasks: merged, isLoading: false });
    };

    const activeQ = query(
      collection(db, 'tasks'), 
      where('userId', '==', userId),
      where('completed', '==', false),
      orderBy('order', 'asc')
    );
    
    // Note: This requires a composite index in Firestore.
    // The browser console will provide a link to create it.
    const completedQ = query(
      collection(db, 'tasks'), 
      where('userId', '==', userId),
      where('completed', '==', true),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );
    
    const unsubscribeActive = onSnapshot(activeQ, (snapshot) => {
      activeTasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Task[];
      updateState();
    }, (error) => {
      console.error("Error fetching active tasks:", error);
      set({ error: error.message, isLoading: false });
    });

    const unsubscribeCompleted = onSnapshot(completedQ, (snapshot) => {
      completedTasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Task[];
      updateState();
    }, (error) => {
      console.error("Error fetching completed tasks (You might need to create an index! Check console for the link):", error);
      // Fallback: If index is missing, we don't crash the active tasks.
    });

    return () => {
      unsubscribeActive();
      unsubscribeCompleted();
    };
  },

  addTask: async (taskData) => {
    const { tasks } = get();
    const activeTasks = tasks.filter((task) => !task.completed);
    const maxOrder = activeTasks.length > 0 ? Math.max(...activeTasks.map(t => t.order)) : -1;
    
    const newTask = {
      ...taskData,
      order: maxOrder + 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, 'tasks'), newTask);
    } catch (error) {
      console.error("Error adding task:", error);
      throw error;
    }
  },

  updateTask: async (id, updates) => {
    const previousTasks = get().tasks;
    set({ tasks: previousTasks.map(t => t.id === id ? { ...t, ...updates } : t) });

    try {
      const taskRef = doc(db, 'tasks', id);
      await updateDoc(taskRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error updating task:", error);
      set({ tasks: previousTasks });
      throw error;
    }
  },

  deleteTask: async (id) => {
    const previousTasks = get().tasks;
    set({ tasks: previousTasks.filter(t => t.id !== id) });

    try {
      const taskRef = doc(db, 'tasks', id);
      await deleteDoc(taskRef);
    } catch (error) {
      console.error("Error deleting task:", error);
      set({ tasks: previousTasks });
      throw error;
    }
  },

  toggleTaskCompletion: async (id, completed) => {
    const previousTasks = get().tasks;
    set({ tasks: previousTasks.map(t => t.id === id ? { ...t, completed } : t) });

    try {
      const taskRef = doc(db, 'tasks', id);
      await updateDoc(taskRef, {
        completed,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error toggling task completion:", error);
      set({ tasks: previousTasks });
      throw error;
    }
  },

  reorderTasks: async (reorderedTasks) => {
    const previousTasks = get().tasks;
    const reorderedWithOrder = reorderedTasks.map((task, index) => ({
      ...task,
      order: index,
    }));
    const reorderedById = new Map(reorderedWithOrder.map((task) => [task.id, task]));
    const nextTasks = previousTasks
      .map((task) => reorderedById.get(task.id) ?? task)
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.order - b.order;
      });

    set({ tasks: nextTasks });

    try {
      const batch = writeBatch(db);

      reorderedWithOrder.forEach((task) => {
        const previousTask = previousTasks.find((item) => item.id === task.id);
        if (previousTask?.order !== task.order) {
          batch.update(doc(db, 'tasks', task.id), {
            order: task.order,
            updatedAt: serverTimestamp(),
          });
        }
      });

      await batch.commit();
    } catch (error) {
      console.error("Error reordering tasks:", error);
      set({ tasks: previousTasks });
      throw error;
    }
  }
}));
