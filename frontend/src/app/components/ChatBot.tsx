// Widget chat SmartHire: menampilkan agent Copilot Studio lewat Direct Line.
import { Suspense, lazy, useEffect, useState } from "react";
import { Bot, Loader2, X } from "lucide-react";
import { Button } from "./ui/button";
import { useApp } from "../context/AppContext";

const CopilotWebChat = lazy(() => import("./CopilotWebChat"));

function WebChatFallback() {
  return (
    <div className="h-full flex items-center justify-center gap-2 p-4 text-sm text-slate-500 dark:text-slate-400">
      <Loader2 className="w-4 h-4 animate-spin" />
      <span>Menyiapkan percakapan...</span>
    </div>
  );
}

/** Panel chat melayang; buka/tutup dikontrol `showChatbot` di AppContext. */
export function ChatBot() {
  const { showChatbot, setShowChatbot, darkMode, state } = useApp();
  const [hasOpened, setHasOpened] = useState(false);

  useEffect(() => {
    if (showChatbot) {
      setHasOpened(true);
    }
  }, [showChatbot]);

  if (!hasOpened && !showChatbot) {
    return null;
  }

  const currentUser = state.currentUser;
  const displayName = currentUser?.name || currentUser?.username || undefined;
  const userId = currentUser?.id ? String(currentUser.id) : undefined;

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 ${
        showChatbot ? "block" : "hidden"
      }`}
    >
      <div className="w-96 max-w-[calc(100vw-2rem)] h-[500px] bg-white dark:bg-slate-800 rounded-lg shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-sky-600 to-blue-600">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <Bot className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-white">AI Career Assistant</h3>
              <p className="text-xs text-blue-100">Copilot Studio</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowChatbot(false)}
            className="text-white hover:bg-white/20"
            aria-label="Close AI Career Assistant"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Percakapan */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <Suspense fallback={<WebChatFallback />}>
            <CopilotWebChat
              darkMode={darkMode}
              userId={userId}
              username={displayName}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
