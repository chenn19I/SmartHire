// Sidebar navigation component

import { Link, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  BarChart3,
  Settings,
  MessageSquare,
  Moon,
  Sun,
  LogOut,
  Users,
  Clock,
  UserCheck,
  FileEdit,
  TrendingUp,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";

interface NavItem {
  label: string;
  icon: any;
  path: string;
}

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { state, darkMode, toggleDarkMode, logout } = useApp();

  const currentUser = state.currentUser;
  const isRecruiter = currentUser?.role === "Company";

  const graduateNavItems: NavItem[] = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/graduate" },
    { label: "Jobs", icon: Briefcase, path: "/graduate/jobs" },
    { label: "Applications", icon: FileText, path: "/graduate/applications" },
    { label: "AI CV Feedback", icon: Sparkles, path: "/graduate/ai-feedback" },
    { label: "Career Insights", icon: TrendingUp, path: "/graduate/insights" },
    { label: "Profile & Settings", icon: Settings, path: "/graduate/settings" },
  ];

  const companyNavItems: NavItem[] = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/company" },
    { label: "Active Jobs", icon: Briefcase, path: "/company/jobs" },
    { label: "Post Job", icon: FileEdit, path: "/company/post-job" },
    { label: "Draft Jobs", icon: FileText, path: "/company/drafts" },
    { label: "Applicants", icon: Users, path: "/company/applicants" },
    { label: "Screening", icon: Clock, path: "/company/screening" },
    { label: "Candidates Match", icon: Sparkles, path: "/company/candidates" },
    { label: "Hired", icon: UserCheck, path: "/company/hired" },
    { label: "Analytics", icon: BarChart3, path: "/company/analytics" },
    { label: "Profile & Settings", icon: Settings, path: "/company/settings" },
  ];

  const navItems = isRecruiter ? companyNavItems : graduateNavItems;

  const isActive = (path: string) => {
    if (path === "/graduate" || path === "/company") {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <div
        className={`
          fixed inset-y-0 left-0 z-50
          w-64 h-screen
          bg-white dark:bg-[#131c2e]
          border-r border-slate-200 dark:border-slate-800
          flex flex-col
          transform transition-transform duration-300 ease-in-out
          md:translate-x-0 md:static md:z-auto
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
            <div className="w-9 h-9 bg-sky-600 rounded-xl flex items-center justify-center shadow-sm shadow-sky-600/20">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>

            <div>
              <span className="font-bold text-lg text-slate-900 dark:text-white leading-none block">
                SmartHire
              </span>
              <p className="text-xs text-slate-500 mt-0.5">
                {isRecruiter ? "Company Panel" : "Worker Panel"}
              </p>
            </div>
          </Link>

          <button
            onClick={onClose}
            className="md:hidden p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 overflow-y-auto">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={`
                    flex items-center gap-3
                    px-3.5 py-2.5 rounded-xl text-sm font-medium
                    transition-colors
                    ${
                      active
                        ? "bg-sky-50 text-sky-700 border border-sky-100 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                    }
                  `}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
          <button
            onClick={toggleDarkMode}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl w-full text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl w-full text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/15 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}
