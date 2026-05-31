import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  CalendarDays,
  User,
  LogOut,
  BrainCircuit,
  Globe,
  GitBranch,
} from "lucide-react";
import { api } from "../api";
import { toast } from "sonner";
import type { Panel } from "../types";

const NAV: { id: Panel; icon: typeof Brain; label: string }[] = [
  { id: "tests", icon: Brain, label: "Tests" },
  { id: "schedule", icon: CalendarDays, label: "Schedule" },
  { id: "profile", icon: User, label: "Profile" },
];

interface Props {
  active: Panel;
  onSelect: (p: Panel) => void;
  onLogout: () => void;
}

export default function Sidebar({ active, onSelect, onLogout }: Props) {
  const handleLogout = async () => {
    try {
      await api.auth.logout();
      onLogout();
    } catch {
      toast.error("Logout failed");
    }
  };

  return (
    <aside
      className="relative flex w-16 shrink-0 flex-col items-center py-4"
      style={{
        background: "#0a0e1a",
        borderRight: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      {/* Logo */}
      <div
        className="mb-6 flex size-9 shrink-0 items-center justify-center rounded-xl text-white"
        style={{ background: "linear-gradient(135deg, #4f8ef7, #7c6af5)" }}
      >
        <img src="/favicon.png" className="size-10" />
      </div>

      {/* Main Panel Nav */}
      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map(({ id, icon: Icon, label }) => (
          <div key={id} className="group relative">
            <button
              onClick={() => onSelect(active === id ? null : id)}
              className="relative flex size-10 items-center justify-center rounded-xl transition-all"
              style={{
                color: active === id ? "#4f8ef7" : "#8899bb",
                background:
                  active === id ? "rgba(79,142,247,0.12)" : "transparent",
              }}
              onMouseEnter={(e) => {
                if (active !== id)
                  e.currentTarget.style.background = "rgba(255,255,255,0.05)";
              }}
              onMouseLeave={(e) => {
                if (active !== id)
                  e.currentTarget.style.background = "transparent";
              }}
            >
              <Icon className="size-4.5" />
              <AnimatePresence>
                {active === id && (
                  <motion.div
                    layoutId="sidebar-pill"
                    className="absolute -left-1 h-5 w-0.5 rounded-r-full"
                    style={{ background: "#4f8ef7" }}
                    initial={{ opacity: 0, scaleY: 0 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    exit={{ opacity: 0, scaleY: 0 }}
                  />
                )}
              </AnimatePresence>
            </button>
            {/* Tooltip */}
            <span
              className="pointer-events-none absolute left-full top-1/2 ml-2.5 -translate-y-1/2 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100"
              style={{
                background: "#131b2e",
                borderColor: "rgba(255,255,255,0.08)",
                zIndex: 100,
              }}
            >
              {label}
            </span>
          </div>
        ))}

        {/* Separator */}
        <div
          className="my-2 h-px w-8 self-center"
          style={{ background: "rgba(255,255,255,0.06)" }}
        />

        {/* Project Context Links */}
        <div className="group relative">
          <a
            href="https://glasscube.uz"
            target="_blank"
            rel="noopener noreferrer"
            className="flex size-10 items-center justify-center rounded-xl transition-all"
            style={{ color: "#8899bb" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.05)";
              e.currentTarget.style.color = "#ffffff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "#8899bb";
            }}
          >
            <Globe className="size-4.5" />
          </a>
          <span
            className="pointer-events-none absolute left-full top-1/2 ml-2.5 -translate-y-1/2 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100"
            style={{
              background: "#131b2e",
              borderColor: "rgba(255,255,255,0.08)",
              zIndex: 100,
            }}
          >
            glasscube.uz
          </span>
        </div>

        <div className="group relative">
          <a
            href="https://github.com/glasscubeio/smart-study-scheduler.git"
            target="_blank"
            rel="noopener noreferrer"
            className="flex size-10 items-center justify-center rounded-xl transition-all"
            style={{ color: "#8899bb" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.05)";
              e.currentTarget.style.color = "#ffffff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "#8899bb";
            }}
          >
            <GitBranch className="size-4.5" />
          </a>
          <span
            className="pointer-events-none absolute left-full top-1/2 ml-2.5 -translate-y-1/2 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100"
            style={{
              background: "#131b2e",
              borderColor: "rgba(255,255,255,0.08)",
              zIndex: 100,
            }}
          >
            View Repository
          </span>
        </div>
      </nav>

      {/* Logout */}
      <div className="group relative">
        <button
          onClick={handleLogout}
          className="flex size-10 items-center justify-center rounded-xl transition-all"
          style={{ color: "#8899bb" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,77,106,0.1)";
            e.currentTarget.style.color = "#ff4d6a";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "#8899bb";
          }}
        >
          <LogOut className="size-4.5" />
        </button>
        <span
          className="pointer-events-none absolute left-full top-1/2 ml-2.5 -translate-y-1/2 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100"
          style={{
            background: "#131b2e",
            borderColor: "rgba(255,255,255,0.08)",
            zIndex: 100,
          }}
        >
          Logout
        </span>
      </div>
    </aside>
  );
}
