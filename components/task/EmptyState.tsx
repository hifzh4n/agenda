import { CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export function EmptyState({ message = "No tasks yet.\nTap + to create your first task." }: { message?: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-20 text-center px-4"
    >
      <motion.div 
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ 
          type: "spring", 
          stiffness: 200, 
          damping: 10, 
          delay: 0.1 
        }}
        className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4"
      >
        <CheckCircle2 className="w-8 h-8 text-muted-foreground opacity-50" />
      </motion.div>
      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-muted-foreground whitespace-pre-line leading-relaxed"
      >
        {message}
      </motion.p>
    </motion.div>
  );
}
