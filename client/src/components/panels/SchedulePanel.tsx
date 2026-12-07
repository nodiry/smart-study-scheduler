import { t } from "../../lib/i18n";
import { motion } from "framer-motion";
import { X, CalendarDays, Clock, Sparkles, BarChart2 } from "lucide-react";
import {
  generateSchedule,
  getChronotypeLabel,
  getPeakHours,
  getOceanProfile,
} from "../../lib/schedule";
import { getFocusInsights } from "../../lib/sessionStore";
import type { User } from "../../types";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface Props {
  user: User;
  onClose: () => void;
}

export default function SchedulePanel({ user, onClose }: Props) {
  const blocks = generateSchedule(user);
  const chronotype = getChronotypeLabel(user);
  const peaks = getPeakHours(user);
  const ocean = getOceanProfile(user);
  const insights = getFocusInsights();

  const byDay = DAYS.reduce(
    (acc, d) => {
      acc[d] = blocks.filter((b) => b.day === d);
      return acc;
    },
    {} as Record<string, typeof blocks>,
  );

  return (
    <motion.div
      className="absolute inset-y-0 right-0 z-20 flex w-96 flex-col shadow-2xl shadow-black/50"
      style={{
        background: "var(--card)",
        borderLeft: "1px solid rgb(var(--ink) / 0.07)",
      }}
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 30, stiffness: 280 }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: "1px solid rgb(var(--ink) / 0.06)" }}
      >
        <div className="flex items-center gap-2.5">
          <CalendarDays className="size-5" style={{ color: "#4f8ef7" }} />
          <h2 className="font-semibold text-white">{t("Schedule")}</h2>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Profile insights */}
        <div
          className="rounded-xl p-4 space-y-3"
          style={{
            background: "rgba(79,142,247,0.07)",
            border: "1px solid rgba(79,142,247,0.15)",
          }}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="size-4" style={{ color: "#4f8ef7" }} />
            <span className="text-sm font-medium text-white">{t("Your Profile")}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div
              className="rounded-lg p-2.5"
              style={{ background: "rgb(var(--ink) / 0.04)" }}
            >
              <p style={{ color: "var(--text-secondary)" }}>{t("Chronotype")}</p>
              <p className="mt-0.5 font-medium text-white">{t(chronotype)}</p>
            </div>
            <div
              className="rounded-lg p-2.5"
              style={{ background: "rgb(var(--ink) / 0.04)" }}
            >
              <div
                className="flex items-center gap-1"
                style={{ color: "var(--text-secondary)" }}
              >
                <Clock className="size-3" />
                <span>{t("Peak Hours")}</span>
              </div>
              <p className="mt-0.5 font-medium text-white">{peaks}</p>
            </div>
          </div>

          {ocean.length > 0 && (
            <div className="space-y-1.5">
              {ocean.map(({ label, score }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="w-24 text-xs" style={{ color: "var(--text-secondary)" }}>
                    {t(label)}
                  </span>
                  <div
                    className="h-1.5 flex-1 overflow-hidden rounded-full"
                    style={{ background: "rgb(var(--ink) / 0.08)" }}
                  >
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        background: "linear-gradient(90deg, #4f8ef7, #7c6af5)",
                        width: `${score}%`,
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${score}%` }}
                      transition={{ delay: 0.3, duration: 0.6 }}
                    />
                  </div>
                  <span className="w-7 text-right text-xs text-white">
                    {Math.round(score)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* No subjects notice */}
        {user.subjects?.length === 0 && (
          <div
            className="rounded-xl p-4 text-center text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            {t("Add subjects in Profile to see schedule suggestions.")}
          </div>
        )}

        {/* No tests notice */}
        {!user.mctq && user.subjects?.length > 0 && (
          <div
            className="rounded-xl p-4 text-sm"
            style={{
              background: "rgba(247,161,79,0.07)",
              border: "1px solid rgba(247,161,79,0.15)",
              color: "#f7a14f",
            }}
          >
            {t("Take the MCTQ test to unlock accurate schedule suggestions.")}
          </div>
        )}

        {/* Focus history chart */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <BarChart2 className="size-4" style={{ color: "#10d9a0" }} />
            <p
              className="text-xs font-medium uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              {t("Focus History")}
            </p>
          </div>
          {insights.length === 0 ? (
            <div
              className="rounded-xl p-4 text-center text-xs"
              style={{
                color: "var(--text-secondary)",
                background: "rgb(var(--ink) / 0.03)",
                border: "1px solid rgb(var(--ink) / 0.06)",
              }}
            >
              {t("Start a session to see your focus patterns here.")}
            </div>
          ) : (
            <div
              className="rounded-xl p-3"
              style={{
                background: "rgba(16,217,160,0.04)",
                border: "1px solid rgba(16,217,160,0.1)",
              }}
            >
              <svg
                width="100%"
                height="72"
                viewBox="0 0 320 72"
                preserveAspectRatio="none"
              >
                {/* Grid lines at 33% and 66% */}
                {[33, 66].map((pct) => {
                  const y = 62 - (pct / 100) * 58;
                  return (
                    <line
                      key={pct}
                      x1="0"
                      y1={y}
                      x2="320"
                      y2={y}
                      stroke="rgb(var(--ink) / 0.06)"
                      strokeWidth="1"
                    />
                  );
                })}
                {/* Bars */}
                {insights.map(({ hour, avgFocus }) => {
                  const bw = Math.max(9, 320 / 24 - 2);
                  const x = (hour / 24) * 320;
                  const bh = (avgFocus / 100) * 58;
                  const y = 62 - bh;
                  const color =
                    avgFocus > 70
                      ? "#10d9a0"
                      : avgFocus > 40
                        ? "#f7a14f"
                        : "#ff4d6a";
                  return (
                    <rect
                      key={hour}
                      x={x}
                      y={y}
                      width={bw}
                      height={bh}
                      fill={color}
                      opacity="0.82"
                      rx="2"
                    />
                  );
                })}
                {/* Hour axis labels */}
                {[0, 6, 12, 18].map((h) => (
                  <text
                    key={h}
                    x={(h / 24) * 320 + 2}
                    y={71}
                    fontSize="7"
                    fill="rgba(136,153,187,0.65)"
                    fontFamily="monospace"
                  >
                    {h === 0
                      ? "12am"
                      : h === 6
                        ? "6am"
                        : h === 12
                          ? "12pm"
                          : "6pm"}
                  </text>
                ))}
              </svg>
              <p
                className="mt-1 text-center text-xs"
                style={{ color: "var(--text-secondary)" }}
              >
                Peak:{" "}
                <span style={{ color: "#10d9a0" }}>
                  {insights.reduce((a, b) =>
                    b.avgFocus > a.avgFocus ? b : a,
                  ).hour}
                  :00
                </span>{" "}
                · Avg:{" "}
                <span style={{ color: "#4f8ef7" }}>
                  {Math.round(
                    insights.reduce((s, h) => s + h.avgFocus, 0) /
                      insights.length,
                  )}
                  %
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Weekly grid */}
        {blocks.length > 0 && (
          <div className="space-y-3">
            <p
              className="text-xs font-medium uppercase tracking-wider"
              style={{ color: "var(--text-secondary)" }}
            >
              {t("Suggested Weekly Plan")}
            </p>
            {DAYS.map((day) => {
              const dayBlocks = byDay[day];
              if (!dayBlocks.length) return null;
              return (
                <div key={day}>
                  <p className="mb-1.5 text-xs font-medium text-white">{t(day)}</p>
                  <div className="space-y-1.5">
                    {dayBlocks.map((b, i) => (
                      <motion.div
                        key={i}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5"
                        style={{ background: "rgb(var(--ink) / 0.04)" }}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <div
                          className="size-2 shrink-0 rounded-full"
                          style={{ background: b.color }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-xs font-medium text-white">
                            {b.subject}
                          </p>
                          <p
                            className="text-xs capitalize"
                            style={{ color: "var(--text-secondary)" }}
                          >
                            {t(b.type)}
                          </p>
                        </div>
                        <span
                          className="text-xs tabular-nums"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {b.start}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
