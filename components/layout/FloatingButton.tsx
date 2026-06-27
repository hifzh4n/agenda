"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FloatingButtonProps {
  onClick: () => void;
}

export function FloatingButton({ onClick }: FloatingButtonProps) {
  return (
    <Button
      size="icon"
      className="fixed bottom-20 right-4 h-14 w-14 rounded-full shadow-lg z-50 bg-primary text-primary-foreground hover:bg-primary/90 transition-transform active:scale-95"
      onClick={onClick}
    >
      <Plus className="h-6 w-6" />
    </Button>
  );
}
