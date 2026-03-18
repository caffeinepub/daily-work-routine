import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bell, Search, Zap } from "lucide-react";
import type { NavView } from "../types/study";

const NAV_ITEMS: { id: NavView; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "goals", label: "Daily Goals" },
  { id: "progress", label: "Weekly Progress" },
  { id: "calendar", label: "Calendar" },
  { id: "community", label: "Community" },
];

interface TopBarProps {
  activeView: NavView;
  onViewChange: (view: NavView) => void;
  userName: string;
}

export function TopBar({ activeView, onViewChange, userName }: TopBarProps) {
  const initials = userName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="topbar-shadow bg-white border-b border-border h-16 flex items-center px-4 gap-4 sticky top-0 z-40">
      {/* Logo */}
      <div className="flex items-center gap-2.5 min-w-[160px]">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <span className="text-white font-bold text-sm">S</span>
        </div>
        <span className="font-bold text-[17px] text-foreground tracking-tight">
          Study<span className="text-primary">Sync</span>
        </span>
      </div>

      {/* Nav */}
      <nav
        className="hidden md:flex items-center gap-1 flex-1"
        aria-label="Main navigation"
      >
        {NAV_ITEMS.map((item) => (
          <button
            type="button"
            key={item.id}
            data-ocid={`nav.${item.id}.link`}
            onClick={() => onViewChange(item.id)}
            className={`px-3.5 py-2 rounded-md text-sm font-medium transition-colors ${
              activeView === item.id
                ? "bg-accent text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-2 ml-auto">
        <button
          type="button"
          data-ocid="topbar.search_input"
          className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Search"
        >
          <Search className="w-4 h-4" />
        </button>
        <button
          type="button"
          data-ocid="topbar.notifications.button"
          className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 ml-1">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden lg:block text-sm font-medium text-foreground">
            {userName}
          </span>
        </div>

        <Button
          data-ocid="topbar.upgrade.button"
          size="sm"
          className="ml-2 bg-primary hover:bg-primary/90 text-white text-xs font-semibold px-3 h-8 gap-1.5"
        >
          <Zap className="w-3 h-3" />
          Upgrade Plan
        </Button>
      </div>
    </header>
  );
}
