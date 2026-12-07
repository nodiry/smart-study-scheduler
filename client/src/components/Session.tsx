import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Square, ChevronDown, Camera, CameraOff, BookOpen } from "lucide-react";
import Owl from "./Owl";
import { useFaceTracking } from "../hooks/useFaceTracking";
import { recordFrame, flushSession } from "../lib/sessionStore";
import { playSound } from "../lib/sounds";
import { t } from "../lib/i18n";
import type { User } from "../types";

function fmt(s: number) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function Session({ user }: { user: User }) {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [cameraOn, setCameraOn] = useState(user.camera?.auto ?? false);
  // showFeed only controls whether the video BOX is visible to the user.
  // The video element itself is always mounted when cameraOn=true so
  // MediaPipe always has a valid ref to attach the stream to.
  const [showFeed, setShowFeed] = useState(false);
  const [subject, setSubject] = useState(user.subjects?.[0]?.name ?? "");
  const [showPicker, setShowPicker] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const subjectRef = useRef(subject);
  subjectRef.current = subject;
  const breakPlayedRef = useRef(false);

  const { videoRef, focusScore, headPose, cameraReady, cameraError } =
    useFaceTracking(cameraOn);
  const focusScoreRef = useRef(focusScore);
  focusScoreRef.current = focusScore;
  const headPoseRef = useRef(headPose);
  headPoseRef.current = headPose;

  // Timer + session data recording
  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setElapsed((e) => {
        const next = e + 1;
        if (next === 1500 && !breakPlayedRef.current) {
          breakPlayedRef.current = true;
          playSound("break");
        }
        return next;
      });
      recordFrame({ ts: Date.now(), focus: focusScoreRef.current, yaw: headPoseRef.current.yaw, pitch: headPoseRef.current.pitch });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  useEffect(() => {
    if (cameraError) playSound("error");
  }, [cameraError]);

  const stop = useCallback(() => {
    setRunning(false);
    playSound("end");
    if (elapsed > 10) flushSession(subjectRef.current);
  }, [elapsed]);

  const toggleSession = () => {
    if (!running) {
      setElapsed(0);
      breakPlayedRef.current = false;
      setRunning(true);
      if (user.camera?.auto) setCameraOn(true);
      playSound("start");
    } else {
      stop();
    }
  };

  const toggleCamera = () => {
    setCameraOn((v) => {
      if (v) setShowFeed(false); // hide feed when camera turns off
      return !v;
    });
  };

  const focusColor = focusScore > 70 ? "#10d9a0" : focusScore > 40 ? "#f7a14f" : "#ff4d6a";

  return (
    <div className="flex h-full flex-col" style={{ background: "var(--bg)" }}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3"
        style={{ borderBottom: "1px solid rgb(var(--ink) / 0.05)" }}>
        <div className="flex items-center gap-3">
          <BookOpen className="size-4" style={{ color: "var(--text-secondary)" }} />
          <span className="text-sm font-medium text-white">{t("Study Session")}</span>
          {running && (
            <motion.span
              className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
              style={{ background: "rgba(16,217,160,0.12)", color: "#10d9a0" }}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            >
              <span className="size-1.5 rounded-full animate-pulse" style={{ background: "#10d9a0" }} />
              {t("Active")}
            </motion.span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button onClick={toggleCamera}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all"
            style={{
              color: cameraOn ? "#4f8ef7" : "var(--text-secondary)",
              background: cameraOn ? "rgba(79,142,247,0.1)" : "rgb(var(--ink) / 0.04)",
              border: "1px solid rgb(var(--ink) / 0.06)",
            }}
          >
            {cameraOn ? <Camera className="size-3.5" /> : <CameraOff className="size-3.5" />}
            {t(cameraOn ? "cameraOn" : "cameraOff")}
          </button>

          {cameraOn && !cameraError && (
            <button onClick={() => setShowFeed((v) => !v)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium transition-all"
              style={{
                color: showFeed ? "#7c6af5" : "var(--text-secondary)",
                background: showFeed ? "rgba(124,106,245,0.1)" : "rgb(var(--ink) / 0.04)",
                border: "1px solid rgb(var(--ink) / 0.06)",
              }}
            >
              {showFeed ? t("Hide feed") : t("Show feed")}
            </button>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
        {/* Subject picker */}
        <div className="relative">
          <button onClick={() => setShowPicker((v) => !v)}
            className="flex items-center gap-2 rounded-xl px-5 py-2.5 font-medium text-white transition-all"
            style={{ background: "rgb(var(--ink) / 0.04)", border: "1px solid rgb(var(--ink) / 0.08)" }}
          >
            {subject || t("Select subject")}
            <ChevronDown className="size-4" style={{ color: "var(--text-secondary)" }} />
          </button>
          <AnimatePresence>
            {showPicker && user.subjects?.length > 0 && (
              <motion.div
                className="absolute left-0 top-full z-20 mt-2 overflow-hidden rounded-xl border"
                style={{ background: "var(--elevated)", borderColor: "rgb(var(--ink) / 0.08)", minWidth: 180 }}
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
              >
                {user.subjects.map((s) => (
                  <button key={s.name} onClick={() => { setSubject(s.name); setShowPicker(false); }}
                    className="block w-full px-4 py-2.5 text-left text-sm text-white transition-colors hover:bg-white/5">
                    {s.name}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Owl */}
        <div className="relative" style={{ width: 360, height: 360 }}>
          <Owl pose={headPose} focusScore={cameraOn ? focusScore : 80} idle={!cameraOn || !cameraReady} />
          {cameraOn && cameraReady && (
            <motion.div
              className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full px-3 py-1.5"
              style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(8px)" }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            >
              <span className="size-2 rounded-full" style={{ background: focusColor }} />
              <span className="text-xs font-semibold" style={{ color: focusColor }}>{focusScore}%</span>
            </motion.div>
          )}
        </div>

        {/* Timer */}
        <div className="text-center">
          <div className="font-mono text-7xl font-bold tracking-tight text-white"
            style={{ letterSpacing: "-0.04em" }}>
            {fmt(elapsed)}
          </div>
          {running && (
            <motion.p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {t("Stay focused. You're doing great.")}
            </motion.p>
          )}
        </div>

        {/* Start / Stop */}
        <motion.button onClick={toggleSession}
          className="flex size-14 items-center justify-center rounded-full text-[#fff] shadow-lg"
          style={{
            background: running ? "rgba(255,77,106,0.15)" : "linear-gradient(135deg, #4f8ef7, #7c6af5)",
            border: running ? "1px solid rgba(255,77,106,0.3)" : "none",
            boxShadow: running ? "none" : "0 8px 32px rgba(79,142,247,0.3)",
          }}
          whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.93 }}
        >
          {running
            ? <Square className="size-5" style={{ color: "#ff4d6a" }} />
            : <Play className="size-6 translate-x-0.5" />}
        </motion.button>
      </div>

      {/* ── Camera video ─────────────────────────────────────────────────────
          ALWAYS mounted when cameraOn so MediaPipe always has a valid DOM node.
          CSS controls whether the user sees it — size + opacity transition.
          ──────────────────────────────────────────────────────────────────── */}
      {cameraOn && (
        <video
          ref={videoRef}
          className="absolute rounded-2xl object-cover"
          style={{
            bottom: showFeed ? 20 : 0,
            right: showFeed ? 20 : 0,
            width: showFeed ? 200 : 2,
            height: showFeed ? 150 : 2,
            opacity: showFeed ? 1 : 0,
            border: showFeed ? "1px solid rgb(var(--ink) / 0.1)" : "none",
            transition: "all 0.35s ease",
            zIndex: 20,
            pointerEvents: showFeed ? "auto" : "none",
          }}
          autoPlay muted playsInline
        />
      )}

      {/* Camera loading / error overlay on the feed */}
      <AnimatePresence>
        {cameraOn && showFeed && (cameraError || !cameraReady) && (
          <motion.div
            className="absolute flex items-center justify-center rounded-2xl text-center"
            style={{ bottom: 20, right: 20, width: 200, height: 150, background: "rgba(10,14,26,0.9)", zIndex: 21 }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            {cameraError ? (
              <p className="text-xs px-3" style={{ color: "var(--text-secondary)" }}>{t("Camera unavailable")}</p>
            ) : (
              <div className="size-5 animate-spin rounded-full border-2"
                style={{ borderColor: "rgba(79,142,247,0.2)", borderTopColor: "#4f8ef7" }} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
