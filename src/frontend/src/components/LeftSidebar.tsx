import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  BarChart2,
  BookOpen,
  Calendar,
  ClipboardList,
  Home,
  Settings,
  Target,
  Users,
} from "lucide-react";
import type { NavView } from "../types/study";

const SIDEBAR_ITEMS: {
  id: NavView | "settings";
  icon: React.ElementType;
  label: string;
}[] = [
  { id: "dashboard", icon: Home, label: "Dashboard" },
  { id: "goals", icon: Target, label: "Daily Goals" },
  { id: "routines", icon: ClipboardList, label: "Routines" },
  { id: "progress", icon: BarChart2, label: "Weekly Progress" },
  { id: "calendar", icon: Calendar, label: "Calendar" },
  { id: "community", icon: Users, label: "Community" },
];

interface LeftSidebarProps {
  activeView: NavView;
  onViewChange: (view: NavView) => void;
}

export function LeftSidebar({ activeView, onViewChange }: LeftSidebarProps) {
  return (
    <aside className="hidden md:flex flex-col w-14 bg-sidebar border-r border-sidebar-border flex-shrink-0">
      <TooltipProvider delayDuration={300}>
        <div className="flex flex-col gap-1 p-2 pt-4 flex-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeView;
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    data-ocid={`sidebar.${item.id}.link`}
                    onClick={() =>
                      item.id !== "settings" && onViewChange(item.id as NavView)
                    }
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                      isActive
                        ? "bg-primary text-white shadow-sm"
                        : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                    }`}
                    aria-label={item.label}
                  >
                    <Icon className="w-5 h-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" className="text-xs">
                  {item.label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        <div className="p-2 pb-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                data-ocid="sidebar.sessions.link"
                className="w-10 h-10 rounded-lg flex items-center justify-center text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                aria-label="Study Sessions"
              >
                <BookOpen className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="text-xs">
              Study Sessions
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                data-ocid="sidebar.settings.button"
                className="w-10 h-10 rounded-lg flex items-center justify-center text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors mt-1"
                aria-label="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="text-xs">
              Settings
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </aside>
  );
}
