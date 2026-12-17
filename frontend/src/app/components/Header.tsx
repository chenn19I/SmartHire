// src/app/components/Header.tsx

import { Bell, MessageSquare, Search } from "lucide-react";
import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useApp } from "../context/AppContext";
import { NotificationPanel } from "./NotificationPanel";
import { getStorageUrl } from "../../lib/api";

function AvatarDisplay({
  src,
  initial,
  isCompany,
}: {
  src: string | null;
  initial: string;
  isCompany?: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt="Profile"
        onError={() => setImgError(true)}
        className={`w-9 h-9 object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0 ${
          isCompany ? "rounded-lg object-contain p-0.5 bg-white" : "rounded-full"
        }`}
      />
    );
  }

  return (
    <div className="w-9 h-9 bg-gradient-to-br from-sky-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
      {initial}
    </div>
  );
}

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const navigate = useNavigate();
  const { setShowChatbot, state } = useApp();
  const currentUser = state.currentUser;

  const [showNotifications, setShowNotifications] = useState(false);
  const [search, setSearch] = useState("");
  const notifContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showNotifications) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showNotifications]);

  const userName = currentUser?.name || currentUser?.username || "User";
  const userEmail = currentUser?.email || "user@email.com";
  const userInitial = userName.charAt(0).toUpperCase();
  const settingsPath =
    currentUser?.role === "Company" ? "/company/settings" : "/graduate/settings";

  const avatarPath =
    currentUser?.role === "Company"
      ? currentUser?.logoUrl
      : currentUser?.avatarUrl;

  const avatarSrc = getStorageUrl(avatarPath);

  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    const keyword = search.toLowerCase();

    if (currentUser?.role === "Company") {
      const jobs = state.jobs
        .filter(
          (job) =>
            job.title?.toLowerCase().includes(keyword) ||
            job.description?.toLowerCase().includes(keyword) ||
            job.skills?.join(" ").toLowerCase().includes(keyword),
        )
        .slice(0, 5)
        .map((job) => ({ type: "job", title: job.title, id: job.id }));

      const apps = state.applications
        .filter((app) => {
          const name = app.workerProfile?.full_name || app.workerProfile?.username || "";
          return name.toLowerCase().includes(keyword);
        })
        .slice(0, 5)
        .map((app) => ({
          type: "applicant",
          title: app.workerProfile?.full_name || app.workerProfile?.username || "Candidate",
          id: app.id,
        }));

      return [...jobs, ...apps];
    }

    return state.jobs
      .filter(
        (job) =>
          job.status !== "Draft" &&
          job.status !== "Closed" &&
          (job.title?.toLowerCase().includes(keyword) ||
            job.company?.toLowerCase().includes(keyword) ||
            job.description?.toLowerCase().includes(keyword) ||
            job.skills?.join(" ").toLowerCase().includes(keyword)),
      )
      .slice(0, 8)
      .map((job) => ({ type: "job", title: job.title, id: job.id }));
  }, [search, state.jobs, state.applications, currentUser]);

  const unreadCount = state.notifications.filter((n) => !n.read_at).length;

  return (
    <header className="h-16 bg-white/95 dark:bg-[#131c2e]/95 border-b border-slate-200 dark:border-slate-800 px-4 md:px-6 flex items-center justify-between gap-2 md:gap-4 backdrop-blur-sm">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={onMenuClick}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
      </Button>

      <div className="flex-1 max-w-xl relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              currentUser?.role === "Company"
                ? "Search jobs or applicants..."
                : "Search jobs, companies, or skills..."
            }
            className="pl-10 bg-slate-50 dark:bg-slate-800/90 border-slate-200 dark:border-slate-700 w-full"
          />
        </div>

        {search.trim() && searchResults.length > 0 && (
          <div className="absolute top-12 left-0 right-0 z-50 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg overflow-hidden">
            {searchResults.map((item, index) => (
              <button
                key={`${item.type}-${item.id}-${index}`}
                className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/60 border-b border-slate-100 dark:border-slate-700/60 last:border-0"
                onClick={() => {
                  const q = encodeURIComponent(item.title);
                  setSearch("");
                  if (currentUser?.role === "Company") {
                    if (item.type === "job") navigate("/company/jobs");
                    else navigate(`/company/applicants?q=${q}`);
                    return;
                  }
                  navigate(`/graduate/jobs?q=${q}`);
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{item.title}</p>
                    <p className="text-xs text-slate-500 capitalize">{item.type}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative" ref={notifContainerRef}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowNotifications((prev) => !prev)}
            className="relative text-slate-600 dark:text-slate-300"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-red-500 text-white">
                {unreadCount}
              </Badge>
            )}
          </Button>
          {showNotifications && (
            <NotificationPanel onClose={() => setShowNotifications(false)} />
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowChatbot(true)}
          className="text-slate-600 dark:text-slate-300"
          title="AI Career Assistant"
        >
          <MessageSquare className="w-5 h-5" />
        </Button>

        <button
          type="button"
          onClick={() => navigate(settingsPath)}
          title="Open Profile & Settings"
          className="flex items-center gap-3 pl-2 md:pl-4 pr-2 py-1 rounded-xl border-l border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left"
        >
          <AvatarDisplay
            src={avatarSrc}
            initial={userInitial}
            isCompany={currentUser?.role === "Company"}
          />

          <div className="text-sm hidden md:block">
            <div className="font-semibold text-slate-900 dark:text-white leading-tight">
              {userName}
            </div>
            <div className="text-slate-500 dark:text-slate-400 text-xs">
              {userEmail}
            </div>
          </div>
        </button>
      </div>
    </header>
  );
}
