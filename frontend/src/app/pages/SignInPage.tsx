import { useState } from "react";
import { Mail, Lock, Eye, EyeOff, Moon, Sun, ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { Link, useNavigate } from "react-router";
import { useApp } from "../context/AppContext";

export default function SignInPage() {
    const navigate = useNavigate();

    const { login, darkMode, toggleDarkMode } = useApp();

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);

    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);

    /* =========================
        LOGIN
    ========================= */

    const handleLogin = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        try {
        setLoading(true);

        setError("");

        const result = await login(email, password);

        if (!result.success) {
            setError(result.error || "Login failed");

            return;
        }

        /* RECRUITER */
        if (result.role === "Company") {
            navigate("/company");
        } else {

        /* WORKER */
            navigate("/graduate");
        }
        } catch (error) {
        setError("Something went wrong");
        } finally {
        setLoading(false);
        }
    };

    return (
        <div
        className="
        min-h-screen
        flex items-center justify-center
        bg-gradient-to-br
        from-slate-100 to-white
        dark:from-slate-900
        dark:to-slate-800
        p-6
        "
        >
        {/* THEME TOGGLE */}
        <button
            onClick={toggleDarkMode}
            className="
            fixed top-6 right-6
            w-11 h-11 rounded-xl
            bg-white/80 dark:bg-slate-800/90
            border border-slate-200
            dark:border-slate-700
            flex items-center justify-center
            text-slate-900 dark:text-white
            shadow-lg
            backdrop-blur-md
            "
        >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <motion.div
            initial={{
            opacity: 0,
            y: 30,
            }}
            animate={{
            opacity: 1,
            y: 0,
            }}
            className="
            w-full max-w-md
            p-8 rounded-3xl
            bg-white/90 dark:bg-slate-800/95
            backdrop-blur-2xl
            border border-slate-200
            dark:border-slate-700
            shadow-2xl
            "
        >
            {/* TITLE */}
            <h1
            className="
            text-4xl font-bold text-center
            text-slate-900 dark:text-white
            mb-2
            "
            >
            Welcome Back
            </h1>

            <p
            className="
            text-center text-slate-500
            dark:text-slate-400 mb-8
            "
            >
            Login to SmartHire AI
            </p>

            <form onSubmit={handleLogin}>

            {/* EMAIL */}
            <div className="mb-5">
            <label
                className="
                text-sm font-medium
                text-slate-700 dark:text-slate-300
                mb-2 block
                "
            >
                Email
            </label>

            <div className="relative">
                <Mail
                className="
                absolute left-4 top-1/2
                -translate-y-1/2
                w-5 h-5 text-slate-400
                "
                />

                <input
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="
                w-full pl-12 pr-4 py-4 rounded-xl
                bg-slate-100 dark:bg-slate-900/70
                border border-slate-200
                dark:border-slate-700
                focus:outline-none
                focus:ring-2 focus:ring-sky-500
                text-slate-900 dark:text-white
                "
                />
            </div>
            </div>

            {/* PASSWORD */}
            <div className="mb-5">
            <label
                className="
                text-sm font-medium
                text-slate-700 dark:text-slate-300
                mb-2 block
                "
            >
                Password
            </label>

            <div className="relative">
                <Lock
                className="
                absolute left-4 top-1/2
                -translate-y-1/2
                w-5 h-5 text-slate-400
                "
                />

                <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="
                w-full pl-12 pr-12 py-4 rounded-xl
                bg-slate-100 dark:bg-slate-900/70
                border border-slate-200
                dark:border-slate-700
                focus:outline-none
                focus:ring-2 focus:ring-sky-500
                text-slate-900 dark:text-white
                "
                />

                <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="
                absolute right-4 top-1/2
                -translate-y-1/2
                "
                >
                {showPassword ? (
                    <EyeOff
                    className="
                    w-5 h-5 text-slate-400
                    "
                    />
                ) : (
                    <Eye
                    className="
                    w-5 h-5 text-slate-400
                    "
                    />
                )}
                </button>
            </div>
            </div>

            {/* ERROR */}
            {error && (
            <div
                className="
                mb-5 p-4 rounded-xl
                bg-red-500/15
                border border-red-500/30
                text-red-600 dark:text-red-300 text-sm
                "
            >
                {error}
            </div>
            )}

            <button
            type="submit"
            disabled={loading}
            className="
            w-full py-4 rounded-xl
            bg-gradient-to-r
            from-sky-500 to-blue-600
            text-white font-semibold
            hover:scale-[1.01]
            transition-all
            mb-4
            disabled:opacity-50
            "
            >
            {loading ? "Loading..." : "Login"}
            </button>
            </form>

            {/* BACK TO HOME */}
            <button
            type="button"
            onClick={() => navigate("/")}
            className="
            w-full py-4 rounded-xl
            bg-slate-100 dark:bg-slate-700/60
            border border-slate-200
            dark:border-slate-600
            text-slate-700 dark:text-slate-200
            font-medium
            hover:bg-slate-200
            dark:hover:bg-slate-700
            transition-all
            mb-4 flex items-center justify-center gap-2
            "
            >
            <ArrowLeft className="w-4 h-4" /> Back to Home
            </button>

            {/* SIGNUP */}
            <p
            className="
            text-center text-sm
            text-slate-500 mt-6
            "
            >
            Don't have an account?{" "}
            <Link
                to="/signup"
                className="
                text-sky-500 font-medium
                hover:underline
                "
            >
                Sign Up
            </Link>
            </p>
        </motion.div>
        </div>
    );
}
