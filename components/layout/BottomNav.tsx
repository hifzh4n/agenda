"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ListTodo, Calendar, User, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const leftNavItems = [
  { name: "Home", href: "/home", icon: Home },
  { name: "Task", href: "/task", icon: ListTodo },
];

const rightNavItems = [
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "Profile", href: "/profile", icon: User },
];

type NavItem = (typeof leftNavItems)[number] | (typeof rightNavItems)[number];

interface BottomNavProps {
  onAddClick?: () => void;
}

export function BottomNav({ onAddClick }: BottomNavProps) {
  const pathname = usePathname();

  const renderNavItem = (item: NavItem) => {
    const isActive = pathname === item.href;
    const Icon = item.icon;

    return (
      <Link
        key={item.name}
        href={item.href}
        aria-label={item.name}
        className={cn(
          "flex flex-col items-center justify-center w-full h-full transition-colors",
          isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
        )}
      >
        <Icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 2} />
        <span className="sr-only">{item.name}</span>
      </Link>
    );
  };

  return (
    <nav className="fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-6 right-6 z-50 bg-card rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.5)]">
      <div className="flex justify-between items-center h-20 px-2 relative">
        <div className="flex-1 flex justify-around h-full pr-8">
          {leftNavItems.map(renderNavItem)}
        </div>
        
        {/* Center Protrusion */}
        <div className="absolute left-1/2 -translate-x-1/2 -top-8 w-[72px] h-[72px] bg-card rounded-full flex items-center justify-center">
          {/* Left Inverted Corner */}
          <div 
            className="absolute top-[8px] -left-[24px] w-[24px] h-[24px]"
            style={{ background: 'radial-gradient(circle at top left, transparent 24px, var(--card) 24.5px)' }}
          />
          {/* Right Inverted Corner */}
          <div 
            className="absolute top-[8px] -right-[24px] w-[24px] h-[24px]"
            style={{ background: 'radial-gradient(circle at top right, transparent 24px, var(--card) 24.5px)' }}
          />
          
          <button
            type="button"
            onClick={onAddClick}
            aria-label="Add task"
            className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-400 via-orange-500 to-pink-500 text-white shadow-[0_4px_15px_rgb(249,115,22,0.4)] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform z-50"
          >
            <Plus className="w-7 h-7" strokeWidth={2.5} />
          </button>
        </div>

        <div className="flex-1 flex justify-around h-full pl-8">
          {rightNavItems.map(renderNavItem)}
        </div>
      </div>
    </nav>
  );
}
