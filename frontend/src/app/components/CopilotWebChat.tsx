import { useCallback, useEffect, useMemo, useState } from "react";
import ReactWebChat, { createDirectLine } from "botframework-webchat";
import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "./ui/button";

const DEFAULT_TOKEN_URL = "http://127.0.0.1:8001/api/copilot/token";

export interface CopilotWebChatProps {
  darkMode: boolean;
  userId?: string;
  username?: string;
}

/**
 * Mengambil token Direct Line dari FastAPI dan merender widget percakapan Copilot Studio.
 */
export default function CopilotWebChat({
  darkMode,
  userId,
  username,
}: CopilotWebChatProps) {
  const [token, setToken] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const tokenEndpoint =
    (import.meta.env.VITE_COPILOT_TOKEN_URL as string | undefined)?.trim() ||
    DEFAULT_TOKEN_URL;

  useEffect(() => {
    const controller = new AbortController();
    setToken(null);
    setErrorMessage(null);

    const requestUrl = new URL(tokenEndpoint, window.location.origin);
    if (userId) {
      requestUrl.searchParams.set("user_id", `dl_${userId}`);
    }
    if (username) {
      requestUrl.searchParams.set("user_name", username);
    }

    fetch(requestUrl.toString(), {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) {
          const detail = await res
            .json()
            .then((d) => d?.detail)
            .catch(() => null);
          throw new Error(detail || `HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (!data?.token) {
          throw new Error("Token Direct Line kosong.");
        }
        setToken(data.token);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setErrorMessage(
          err instanceof Error && err.message
            ? err.message
            : "Asisten tidak dapat dihubungi."
        );
      });

    return () => controller.abort();
  }, [tokenEndpoint, userId, username, attempt]);

  const handleRetry = useCallback(() => {
    setAttempt((prev) => prev + 1);
  }, []);

  const directLine = useMemo(
    () => (token ? createDirectLine({ token }) : null),
    [token]
  );

  const styleOptions = useMemo(
    () => ({
      rootHeight: "100%",
      rootWidth: "100%",
      accent: darkMode ? "#38bdf8" : "#0284c7",
      backgroundColor: darkMode ? "#1e293b" : "#ffffff",
      bubbleBackground: darkMode ? "#334155" : "#f1f5f9",
      bubbleTextColor: darkMode ? "#f8fafc" : "#0f172a",
      bubbleBorderColor: darkMode ? "#475569" : "#e2e8f0",
      bubbleBorderRadius: 12,
      bubbleFromUserBackground: "#0284c7",
      bubbleFromUserTextColor: "#ffffff",
      bubbleFromUserBorderRadius: 12,
      sendBoxBackground: darkMode ? "#0f172a" : "#ffffff",
      sendBoxTextColor: darkMode ? "#f8fafc" : "#0f172a",
      sendBoxPlaceholderColor: darkMode ? "#94a3b8" : "#64748b",
      sendBoxButtonColor: darkMode ? "#cbd5e1" : "#475569",
      sendBoxButtonColorOnHover: darkMode ? "#38bdf8" : "#0284c7",
      sendBoxBorderTop: darkMode ? "solid 1px #334155" : "solid 1px #e2e8f0",
      subtle: darkMode ? "#94a3b8" : "#64748b",
      timestampColor: darkMode ? "#94a3b8" : "#64748b",
      botAvatarInitials: "AI",
      botAvatarBackgroundColor: "#0284c7",
      userAvatarInitials: (username?.[0] || "U").toUpperCase(),
      userAvatarBackgroundColor: darkMode ? "#475569" : "#64748b",
    }),
    [darkMode, username]
  );

  if (errorMessage) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Asisten tidak dapat dihubungi ({errorMessage}). Pastikan FastAPI dan
          konfigurasi Copilot Studio sudah aktif.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRetry}
          className="gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Coba Lagi
        </Button>
      </div>
    );
  }

  if (!directLine) {
    return (
      <div className="h-full flex items-center justify-center gap-2 p-4 text-sm text-slate-500 dark:text-slate-400">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Memuat asisten...</span>
      </div>
    );
  }

  return (
    <ReactWebChat
      className="h-full w-full"
      directLine={directLine}
      locale="id-ID"
      userID={userId ? `dl_${userId}` : undefined}
      username={username}
      styleOptions={styleOptions}
    />
  );
}
