import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Zap, Github, ExternalLink, GitBranch } from "lucide-react";
import AuthPanel from "./panels/AuthPanel";
import HowItWorks from "./HowItWorks";
import type { User } from "../types";

interface Props {
  onLogin: (user: User) => void;
}

const stats = [
  { value: "3×", label: "Better retention" },
  { value: "40%", label: "Less study time" },
  { value: "100%", label: "Personalized" },
];

export default function Landing({ onLogin }: Props) {
  const [showAuth, setShowAuth] = useState(false);
  const [showHow, setShowHow] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signup");

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-between overflow-hidden pt-32 pb-12"
      style={{ background: "#080b14" }}
    >
      {/* Background orbs */}
      <motion.div
        className="pointer-events-none absolute left-[15%] top-[20%] h-125 w-125 rounded-full opacity-25"
        style={{
          background: "radial-gradient(circle, #4f8ef7 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.25, 0.4, 0.25] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-[15%] right-[15%] h-100 w-100 rounded-full opacity-20"
        style={{
          background: "radial-gradient(circle, #7c6af5 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.35, 0.2] }}
        transition={{
          duration: 11,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 3,
        }}
      />

      {/* Header */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-8 py-6 backdrop-blur-sm bg-[#080b14]/10">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <img src="/favicon.png" alt="logo" className="size-12" />
            <span className="font-semibold text-white">
              Smart Study Scheduler
            </span>
          </div>

          {/* Main platform link badge */}
          <a
            href="https://glasscube.uz"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all hover:bg-white/5 md:flex"
            style={{
              borderColor: "rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.02)",
              color: "#8899bb",
            }}
          >
            Part of glasscube.uz
            <ExternalLink className="size-3" />
          </a>
        </div>

        <div className="flex items-center gap-4">
          {/* Source Code Link */}
          <a
            href="https://github.com/glasscubeio/smart-study-scheduler.git"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg p-2 text-sm transition-colors hover:text-white"
            style={{ color: "#8899bb" }}
            title="View Source Code"
          >
            <GitBranch className="size-4" />
            <span className="hidden sm:inline">Source</span>
          </a>

          <button
            onClick={() => {
              setAuthMode("signin");
              setShowAuth(true);
            }}
            className="rounded-lg bg-white/5 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            Sign In
          </button>
        </div>
      </header>

      {/* Hero */}
      <motion.div
        className="relative z-10 my-auto max-w-3xl px-6 text-center"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <motion.div
          className="mb-8 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm"
          style={{
            borderColor: "rgba(79,142,247,0.25)",
            background: "rgba(79,142,247,0.08)",
            color: "#4f8ef7",
          }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
        >
          <Zap className="size-3.5 fill-current" />
          Adaptive Study Intelligence
        </motion.div>

        <h1 className="mb-6 text-7xl font-bold leading-none tracking-tight text-white md:text-8xl">
          Study Smart.
          <br />
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(135deg, #4f8ef7 0%, #7c6af5 50%, #10d9a0 100%)",
            }}
          >
            Not Hard.
          </span>
        </h1>

        <p
          className="mx-auto mb-12 max-w-xl text-lg leading-relaxed"
          style={{ color: "#8899bb" }}
        >
          Your brain has a rhythm. SmartScheduler learns it — tracking your
          focus, running personality tests, and building a study plan that
          actually fits you.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <motion.button
            onClick={() => {
              setAuthMode("signin");
              setShowAuth(true);
            }}
            className="flex items-center gap-2 rounded-xl px-8 py-4 font-semibold text-white text-lg shadow-lg transition-all"
            style={{
              background: "linear-gradient(135deg, #4f8ef7, #7c6af5)",
              boxShadow: "0 8px 32px rgba(79,142,247,0.25)",
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            Start Learning
            <ArrowRight className="size-5" />
          </motion.button>
          <motion.button
            onClick={() => setShowHow(true)}
            className="rounded-xl px-8 py-4 font-semibold text-lg text-white transition-all"
            style={{
              border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(255,255,255,0.03)",
            }}
            whileHover={{ scale: 1.02, background: "rgba(255,255,255,0.06)" }}
            whileTap={{ scale: 0.97 }}
          >
            How It Works →
          </motion.button>
        </div>

        {/* Stats */}
        <motion.div
          className="mx-auto mt-20 grid max-w-sm grid-cols-3 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl font-bold text-white">{s.value}</div>
              <div className="mt-1 text-xs" style={{ color: "#8899bb" }}>
                {s.label}
              </div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Footer */}
      <footer
        className="relative z-10 mt-12 w-full max-w-6xl border-t px-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
        style={{ borderColor: "rgba(255,255,255,0.05)" }}
      >
        <div style={{ color: "#8899bb" }} className="flex items-center gap-1">
          <span>Made by</span>
          <a
            href="https://github.com/nodiry"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 font-medium text-white transition-colors hover:text-[#4f8ef7]"
          >
            <Github className="size-3.5" />
            nodiry
          </a>
        </div>

        <div className="flex items-center gap-4" style={{ color: "#8899bb" }}>
          <a
            href="https://glasscube.uz"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            glasscube.uz
          </a>
          <span className="text-white/10">•</span>
          <a
            href="https://github.com/glasscubeio/smart-study-scheduler.git"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            Repository
          </a>
        </div>
      </footer>

      <AnimatePresence>
        {showAuth && (
          <AuthPanel
            mode={authMode}
            onClose={() => setShowAuth(false)}
            onLogin={onLogin}
            onModeChange={setAuthMode}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showHow && <HowItWorks onClose={() => setShowHow(false)} />}
      </AnimatePresence>
    </div>
  );
}
