import { Button, Card, Badge } from "../components/ui/core";
import {
  Upload,
  Search,
  Briefcase,
  TrendingUp,
  CheckCircle,
  BrainCircuit,
  Moon,
  Sun,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router";
import { motion } from "motion/react";
import { useApp } from "../context/AppContext";

export function LandingPage() {
  const { state, darkMode, toggleDarkMode } = useApp();
  const dashboardPath =
    state.currentUser?.role === "Company" ? "/company" : "/graduate";

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-sky-50/70 via-white to-slate-50 text-slate-900 dark:from-slate-900 dark:via-[#111c33] dark:to-slate-800 dark:text-white transition-colors duration-300">
      {/* TOP NAVBAR */}
      <header className="relative z-50 border-b border-slate-200/70 dark:border-slate-800 bg-white/80 dark:bg-slate-900/90 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-sky-600 rounded-xl flex items-center justify-center shadow-sm shadow-sky-600/25">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">
              SmartHire
            </span>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {state.currentUser ? (
              <Link to={dashboardPath}>
                <button
                  className="
                    px-5 py-2 rounded-xl
                    bg-sky-600
                    text-white
                    hover:bg-sky-700
                    shadow-sm shadow-sky-600/20
                    transition-all duration-200
                    text-sm font-medium
                  "
                >
                  Dashboard
                </button>
              </Link>
            ) : (
              <>
                <Link to="/signin">
                  <button
                    className="
                      px-4 sm:px-5 py-2 rounded-xl
                      border border-slate-200 dark:border-slate-700
                      bg-white dark:bg-slate-800
                      text-slate-700 dark:text-white
                      hover:bg-slate-100 dark:hover:bg-slate-700
                      transition-all duration-200
                      text-sm font-medium
                    "
                  >
                    Masuk
                  </button>
                </Link>

                <Link to="/signup">
                  <button
                    className="
                      px-4 sm:px-5 py-2 rounded-xl
                      bg-sky-600
                      text-white
                      hover:bg-sky-700
                      shadow-sm shadow-sky-600/20
                      transition-all duration-200
                      text-sm font-medium
                    "
                  >
                    Daftar
                  </button>
                </Link>
              </>
            )}

            <button
              onClick={toggleDarkMode}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="
                flex items-center justify-center
                w-10 h-10 rounded-xl
                bg-slate-100 dark:bg-slate-800
                border border-slate-200 dark:border-slate-700
                text-slate-700 dark:text-white
                hover:bg-slate-200 dark:hover:bg-slate-700
                transition-all duration-200
              "
            >
              {darkMode ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <main className="relative flex-1 flex items-center py-12 lg:py-20 overflow-hidden">
        {/* SUBTLE BACKDROP GLOW */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[520px] bg-sky-400/15 dark:bg-sky-500/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center relative z-10">
          {/* LEFT */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col gap-6"
          >
            <Badge className="w-fit gap-1.5 bg-sky-50 text-sky-700 border border-sky-200 px-3 py-1 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              Platform Rekrutmen Cerdas
            </Badge>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.12] text-slate-900 dark:text-white">
              Cari pekerjaan yang{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-blue-600 dark:from-sky-400 dark:to-blue-500">
                cocok
              </span>{" "}
              dengan kemampuanmu.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              Upload CV, temukan lowongan yang relevan, dan lamar pekerjaan
              dengan lebih cepat tanpa proses yang ribet.
            </p>

            {/* CTA BUTTONS */}
            <div className="flex flex-wrap items-center gap-3.5 mt-2">
              <Link to={state.currentUser ? dashboardPath : "/signup"}>
                <Button size="lg" className="gap-2">
                  <Upload className="w-5 h-5" />
                  Upload CV
                </Button>
              </Link>

              <Link to={state.currentUser ? "/graduate/jobs" : "/signin"}>
                <Button size="lg" variant="secondary" className="gap-2">
                  <Search className="w-5 h-5" />
                  Lihat Lowongan
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* RIGHT */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <div
              className="
                rounded-3xl
                border border-slate-200/90 dark:border-slate-700
                bg-white/90 dark:bg-slate-800/95
                shadow-xl shadow-slate-200/60 dark:shadow-none
                backdrop-blur-md
                overflow-hidden
              "
            >
              <div className="p-6 grid gap-4">
                {/* CV SCORE */}
                <Card className="p-5 border-slate-200 bg-slate-50/90 dark:border-slate-700 dark:bg-slate-900/70">
                  <div className="flex items-center gap-5">
                    <div className="relative w-20 h-20 shrink-0">
                      <svg
                        className="w-full h-full -rotate-90"
                        viewBox="0 0 36 36"
                      >
                        <path
                          strokeDasharray="100, 100"
                          className="stroke-current text-slate-200 dark:text-slate-700"
                          strokeWidth="3"
                          fill="none"
                          d="M18 2.0845
                          a 15.9155 15.9155 0 0 1 0 31.831
                          a 15.9155 15.9155 0 0 1 0 -31.831"
                        />

                        <path
                          strokeDasharray="85, 100"
                          className="stroke-current text-sky-600 dark:text-sky-500"
                          strokeWidth="3"
                          fill="none"
                          d="M18 2.0845
                          a 15.9155 15.9155 0 0 1 0 31.831
                          a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>

                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xl font-bold text-slate-900 dark:text-white">
                          85
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-lg text-slate-900 dark:text-white">
                          Kesesuaian CV
                        </h3>

                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                      </div>

                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        CV kamu sudah cukup sesuai untuk posisi Frontend
                        Developer.
                      </p>
                    </div>
                  </div>
                </Card>

                {/* JOB CARD */}
                <Card className="p-5 border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70">
                  <div className="flex justify-between items-start mb-4 gap-3">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-sky-50 border border-sky-100 dark:bg-slate-800 dark:border-slate-700 flex items-center justify-center shrink-0">
                        <Briefcase className="w-6 h-6 text-sky-600 dark:text-sky-500" />
                      </div>

                      <div>
                        <h4 className="font-semibold text-slate-900 dark:text-white">
                          Frontend Developer
                        </h4>

                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          PT Digital Nusantara • Jakarta
                        </p>
                      </div>
                    </div>

                    <Badge variant="success">Cocok</Badge>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Badge>React</Badge>
                    <Badge>TypeScript</Badge>
                    <Badge>Tailwind</Badge>
                  </div>
                </Card>

                {/* INSIGHT */}
                <div
                  className="
                    flex items-start gap-3
                    bg-sky-50/70 dark:bg-slate-900/70
                    p-4 rounded-xl
                    border border-sky-100 dark:border-slate-700
                  "
                >
                  <BrainCircuit className="w-5 h-5 text-sky-600 dark:text-sky-500 shrink-0 mt-0.5" />

                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    Skill React dan TypeScript saat ini cukup banyak dicari
                    untuk posisi frontend developer.
                  </p>
                </div>
              </div>
            </div>

            {/* DECORATION */}
            <div
              className="
                hidden sm:flex
                absolute -right-4 -top-4
                w-16 h-16 rounded-2xl
                bg-white dark:bg-slate-800
                border border-sky-200 dark:border-sky-500/30
                shadow-lg shadow-sky-500/10
                items-center justify-center
              "
            >
              <TrendingUp className="w-7 h-7 text-sky-600 dark:text-sky-500" />
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
