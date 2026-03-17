import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bell } from "lucide-react";
import type { NavTab } from "../types";

interface AppHeaderProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

const navItems: { id: NavTab; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "tasks", label: "Tasks" },
  { id: "habits", label: "Habits" },
  { id: "timeline", label: "Timeline" },
  { id: "reports", label: "Reports" },
];

export function AppHeader({ activeTab, onTabChange }: AppHeaderProps) {
  return (
    <header className="header-gradient sticky top-0 z-50 w-full">
      <div className="max-w-7xl mx-auto px-6 flex items-center h-16 gap-8">
        {/* Brand */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
            <span className="text-white font-bold text-sm">R</span>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">
            ROUTINELY
          </span>
        </div>

        {/* Nav */}
        <nav className="flex items-center gap-1 flex-1">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              data-ocid={`nav.${item.id}.link`}
              onClick={() => onTabChange(item.id)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors relative ${
                activeTab === item.id
                  ? "text-white"
                  : "text-white/60 hover:text-white/90"
              }`}
            >
              {item.label}
              {activeTab === item.id && (
                <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-white rounded-full" />
              )}
            </button>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            aria-label="Notifications"
          >
            <Bell size={16} className="text-white" />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-white/80 text-sm font-medium hidden sm:block">
              Sarah J.
            </span>
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-bold">
                SJ
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>
    </header>
  );
}
