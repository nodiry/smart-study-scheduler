import { t } from "../lib/i18n";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

/* ── Data ────────────────────────────────────────── */
const INPUTS = [
  { id: "eye",   label: "Eye Tracking",     sub: "gaze • blink • EAR", color: "#4f8ef7", emoji: "👁" },
  { id: "face",  label: "Face Pose",        sub: "yaw • pitch • roll",  color: "#7c6af5", emoji: "🤖" },
  { id: "ocean", label: "OCEAN Profile",    sub: "32 personality types", color: "#a78bfa", emoji: "🧬" },
  { id: "mctq",  label: "Chronotype",       sub: "sleep cycle analysis", color: "#10d9a0", emoji: "🌙" },
  { id: "asrs",  label: "ASRS Attention",   sub: "focus span scoring",  color: "#f7a14f", emoji: "⚡" },
];

const OUTPUTS = [
  { label: "Peak Study Hours",  sub: "highest focus window",    color: "#4f8ef7" },
  { label: "Session Length",    sub: "optimal before fatigue",  color: "#7c6af5" },
  { label: "Method Mix",        sub: "learn → practice → review", color: "#10d9a0" },
  { label: "Break Rhythm",      sub: "recovery timing",         color: "#f7a14f" },
];

/* ── SVG path helpers ───────────────────────────── */
// Nodes are positioned in a 900×480 viewBox
// Inputs at x≈80, engine center at x≈450, outputs at x≈820
const NODE_X   = 80;
const ENGINE_X = 450;
const OUTPUT_X = 820;
const ENGINE_Y = 240;

// 5 inputs evenly spaced vertically
const INPUT_YS  = [72, 152, 232, 312, 392];
// 4 outputs centered around ENGINE_Y
const OUTPUT_YS = [112, 192, 288, 368];

function inputPath(i: number) {
  const y = INPUT_YS[i];
  return `M ${NODE_X + 110} ${y} C ${ENGINE_X - 180} ${y}, ${ENGINE_X - 180} ${ENGINE_Y}, ${ENGINE_X - 52} ${ENGINE_Y}`;
}

function outputPath(i: number) {
  const y = OUTPUT_YS[i];
  return `M ${ENGINE_X + 52} ${ENGINE_Y} C ${ENGINE_X + 180} ${ENGINE_Y}, ${ENGINE_X + 180} ${y}, ${OUTPUT_X - 130} ${y}`;
}

/* ── Spinning engine rings ──────────────────────── */
function Engine({ active }: { active: boolean }) {
  return (
    <g transform={`translate(${ENGINE_X}, ${ENGINE_Y})`}>
      {/* Outer glow */}
      <motion.circle
        cx={0} cy={0} r={56}
        fill="none"
        stroke="#4f8ef7"
        strokeWidth={1}
        strokeOpacity={active ? 0.25 : 0.08}
        animate={{ r: active ? [56, 60, 56] : 56 }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Rotating dashed outer ring */}
      <motion.circle
        cx={0} cy={0} r={48}
        fill="none"
        stroke="#7c6af5"
        strokeWidth={1.5}
        strokeDasharray="8 6"
        animate={{ rotate: active ? 360 : 0 }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: "center" }}
      />

      {/* Counter-rotating inner ring */}
      <motion.circle
        cx={0} cy={0} r={36}
        fill="none"
        stroke="#4f8ef7"
        strokeWidth={1.5}
        strokeDasharray="4 8"
        animate={{ rotate: active ? -360 : 0 }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: "center" }}
      />

      {/* Core orb */}
      <motion.circle
        cx={0} cy={0} r={22}
        fill="var(--card)"
        stroke="#4f8ef7"
        strokeWidth={2}
        animate={active ? {
          fill: ["var(--card)", "#141e3a", "var(--card)"],
          strokeOpacity: [0.8, 1, 0.8],
        } : {}}
        transition={{ duration: 1.5, repeat: Infinity }}
      />

      {/* Brain icon text */}
      <text x={0} y={6} textAnchor="middle" fontSize={18} fill="#4f8ef7" fontFamily="sans-serif">🧠</text>

      {/* Orbiting data dots */}
      {active && [0, 120, 240].map((angle, k) => (
        <motion.circle
          key={k}
          cx={0} cy={0} r={3}
          fill={["#4f8ef7", "#10d9a0", "#f7a14f"][k]}
          animate={{ rotate: 360 }}
          transition={{ duration: 2 + k * 0.5, repeat: Infinity, ease: "linear", delay: k * 0.3 }}
          style={{
            transformOrigin: "center",
            offsetPath: `circle(${30}px)`,
            offsetDistance: `${angle / 360 * 100}%`,
          }}
        />
      ))}
    </g>
  );
}

/* ── Main component ─────────────────────────────── */
export default function HowItWorks({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState(0);
  // phase: 0=inputs appear, 1=paths draw, 2=engine active, 3=outputs, 4=done
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const steps = [400, 1600, 2400, 3000];
    steps.forEach((delay, i) => {
      timerRef.current = setTimeout(() => setPhase(i + 1), delay);
    });
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Card */}
      <motion.div
        className="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border shadow-2xl shadow-black/70"
        style={{ background: "var(--bg)", borderColor: "rgba(79,142,247,0.2)" }}
        initial={{ scale: 0.9, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 24 }}
        transition={{ type: "spring", damping: 26, stiffness: 280 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5"
          style={{ borderBottom: "1px solid rgb(var(--ink) / 0.06)" }}>
          <div>
            <h2 className="text-xl font-bold text-white">{t("How it works")}</h2>
            <p className="mt-0.5 text-xs" style={{ color: "var(--text-secondary)" }}>
              {t("Real-time data flows into the algorithm, and your schedule adapts continuously")}
            </p>
          </div>
          <button onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white">
            <X className="size-4" />
          </button>
        </div>

        {/* Viz area */}
        <div className="relative select-none" style={{ height: 464 }}>
          {/* SVG layer — paths + particles */}
          <svg
            viewBox="0 0 900 480"
            className="absolute inset-0 w-full h-full"
            style={{ overflow: "visible" }}
          >
            <defs>
              {/* Path defs for animateMotion */}
              {INPUTS.map((_, i) => (
                <path key={i} id={`p-in-${i}`} d={inputPath(i)} />
              ))}
              {OUTPUTS.map((_, i) => (
                <path key={i} id={`p-out-${i}`} d={outputPath(i)} />
              ))}
            </defs>

            {/* Input paths */}
            {INPUTS.map((inp, i) => (
              <motion.path
                key={i}
                d={inputPath(i)}
                fill="none"
                stroke={inp.color}
                strokeWidth={1.5}
                strokeOpacity={0.35}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: phase >= 1 ? 1 : 0 }}
                transition={{ duration: 0.7, delay: i * 0.12, ease: "easeOut" }}
              />
            ))}

            {/* Input particles — appear after paths draw */}
            {phase >= 2 && INPUTS.map((inp, i) => (
              [0, 0.55, 1.1].map((d, k) => (
                <circle key={`${i}-${k}`} r={3} fill={inp.color} fillOpacity={0.8}>
                  <animateMotion dur="1.8s" repeatCount="indefinite" begin={`${d + i * 0.15}s`}>
                    <mpath xlinkHref={`#p-in-${i}`} />
                  </animateMotion>
                </circle>
              ))
            ))}

            {/* Engine */}
            <Engine active={phase >= 2} />

            {/* Output paths */}
            {OUTPUTS.map((out, i) => (
              <motion.path
                key={i}
                d={outputPath(i)}
                fill="none"
                stroke={out.color}
                strokeWidth={1.5}
                strokeOpacity={0.35}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: phase >= 3 ? 1 : 0 }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
              />
            ))}

            {/* Output particles */}
            {phase >= 3 && OUTPUTS.map((out, i) => (
              [0, 0.6].map((d, k) => (
                <circle key={`out-${i}-${k}`} r={3} fill={out.color} fillOpacity={0.8}>
                  <animateMotion dur="1.4s" repeatCount="indefinite" begin={`${d + i * 0.2}s`}>
                    <mpath xlinkHref={`#p-out-${i}`} />
                  </animateMotion>
                </circle>
              ))
            ))}

            {/* Engine label */}
            <text x={ENGINE_X} y={ENGINE_Y + 72} textAnchor="middle"
              fontSize={10} fill="var(--text-secondary)" fontFamily="sans-serif">
              {t("ADAPTIVE ENGINE")}
            </text>
          </svg>

          {/* Input node cards */}
          <div className="absolute left-0 top-0 h-full flex flex-col justify-around py-8 pl-5 pr-0"
            style={{ width: 190 }}>
            {INPUTS.map((inp, i) => (
              <motion.div
                key={inp.id}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2"
                style={{
                  background: `${inp.color}10`,
                  border: `1px solid ${inp.color}30`,
                }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: phase >= 0 ? 1 : 0, x: phase >= 0 ? 0 : -20 }}
                transition={{ delay: 0.1 + i * 0.1, duration: 0.35 }}
              >
                <span className="text-base">{inp.emoji}</span>
                <div>
                  <p className="text-xs font-semibold text-white leading-tight">{t(inp.label)}</p>
                  <p className="text-[10px] leading-tight" style={{ color: inp.color + "bb" }}>
                    {t(inp.sub)}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Center engine label */}
          <AnimatePresence>
            {phase >= 2 && (
              <motion.div
                className="absolute text-center"
                style={{ left: ENGINE_X - 50, top: ENGINE_Y + 82, width: 100 }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              >
                <p className="text-[10px] uppercase tracking-widest" style={{ color: "#4f8ef7" }}>
                  {t("processing")}
                </p>
                <motion.p
                  className="text-xs font-medium text-white mt-0.5"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  {t(["Correlating...", "Learning...", "Optimizing..."][phase % 3])}
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Output cards */}
          <div className="absolute right-0 top-0 h-full flex flex-col justify-around py-10 pr-5"
            style={{ width: 180 }}>
            {OUTPUTS.map((out, i) => (
              <motion.div
                key={i}
                className="rounded-xl px-3 py-2.5"
                style={{
                  background: `${out.color}10`,
                  border: `1px solid ${out.color}30`,
                }}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: phase >= 3 ? 1 : 0, x: phase >= 3 ? 0 : 20 }}
                transition={{ delay: i * 0.12, duration: 0.35 }}
              >
                <div className="flex items-center gap-1.5 mb-0.5">
                  <div className="size-1.5 rounded-full" style={{ background: out.color }} />
                  <p className="text-xs font-semibold text-white">{t(out.label)}</p>
                </div>
                <p className="text-[10px]" style={{ color: "var(--text-secondary)" }}>{t(out.sub)}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom legend */}
        <div className="px-6 pb-5 pt-2" style={{ borderTop: "1px solid rgb(var(--ink) / 0.05)" }}>
          <div className="flex flex-wrap gap-x-6 gap-y-1.5">
            {[
              { label: "Optical data updates every second during sessions", color: "#4f8ef7" },
              { label: "Personality scores recalculate after each test", color: "#7c6af5" },
              { label: "Schedule suggestions improve with more sessions", color: "#10d9a0" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <div className="size-1.5 rounded-full shrink-0" style={{ background: item.color }} />
                <span className="text-[11px]" style={{ color: "var(--text-secondary)" }}>{t(item.label)}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
