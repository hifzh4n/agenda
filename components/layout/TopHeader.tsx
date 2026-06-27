"use client";

import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

const routeTitles: Record<string, string> = {
  "/home": "Home",
  "/task": "Tasks",
  "/calendar": "Calendar",
  "/profile": "Profile"
};

export function TopHeader() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  
  const title = routeTitles[pathname] || "Agenda";
  const initial = user?.email ? user.email.charAt(0).toUpperCase() : "U";

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm pt-6 pb-4 flex items-center justify-between mb-6 -mx-4 px-4">
      <h1 className="text-3xl font-bold text-foreground tracking-tight">{title}</h1>
      <div className="w-9 h-9 rounded-full bg-transparent flex items-center justify-center border border-muted-foreground/30 text-muted-foreground text-sm font-medium">
        {initial}
      </div>
    </header>
  );
}
