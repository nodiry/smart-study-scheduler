import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Brain,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "../../api";
import { t } from "../../lib/i18n";
import type { User } from "../../types";

type TestType = "ocean" | "asrs" | "mctq" | null;

interface Props {
  user: User;
  onUserChange: (u: User) => void;
  onClose: () => void;
}

/* ── OCEAN scoring ─────────────────────────────────── */
const OCEAN_ORDER = ["O", "C", "E", "A", "N"] as const;

function scoreOcean(questions: any[], answers: number[], results: any[] = []): any {
  const domains: Record<string, { plus: number[]; minus: number[] }> = {};
  questions.forEach((q: any, i: number) => {
    const d = q.domain as string;
    if (!domains[d]) domains[d] = { plus: [], minus: [] };
    if (q.keyed === "plus") domains[d].plus.push(answers[i] ?? 3);
    else domains[d].minus.push(answers[i] ?? 3);
  });

  const scores = Object.entries(domains).map(([domain, { plus, minus }]) => {
    const all = [...plus, ...minus];
    const score = all.length
      ? Math.round((all.reduce((a, b) => a + b, 0) / all.length) * 20)
      : 50;
    return { domain, facets: all, score };
  });

  // Build 5-char type string: uppercase = high (≥50), lowercase = low
  const typeKey = OCEAN_ORDER.map((d) => {
    const s = scores.find((sc) => sc.domain === d);
    return s && s.score >= 50 ? d : d.toLowerCase();
  }).join("");

  // Match the type to the results metadata
  const matched = results.find((r: any) => r.type === typeKey);

  return {
    start: Date.now(),
    end: Date.now(),
    type: typeKey,
    title: matched?.title ?? "",
    domains: matched?.domains ?? "",
    desc: matched?.desc ?? "",
    score: scores,
  };
}

/* ── ASRS scoring ──────────────────────────────────── */
function scoreAsrs(questions: any[], answers: number[]): any {
  // Count answers that meet or exceed each question's "safe" threshold
  let inattentive = 0, impulsive = 0;
  questions.forEach((q: any, i: number) => {
    const val = answers[i] ?? 1;
    const counts = val >= (q.safe ?? 3);
    if (q.type === 1 && counts) inattentive++;
    if (q.type === 2 && counts) impulsive++;
  });
  const total = inattentive + impulsive;
  return {
    start: Date.now(),
    end: Date.now(),
    assessment: total >= 4 ? "Likely ADHD" : "Unlikely ADHD",
    inattentive,
    impulsive,
    combined: inattentive >= 2 && impulsive >= 2,
  };
}

/* ── Test menu ─────────────────────────────────────── */
const TESTS = [
  {
    id: "ocean" as TestType,
    title: "OCEAN (Big Five)",
    desc: "Personality dimensions that shape how you learn",
    color: "#4f8ef7",
    time: "10–15 min",
    hasResult: (u: User) => !!u.ocean,
  },
  {
    id: "asrs" as TestType,
    title: "ASRS Screening",
    desc: "Attention and focus tendencies",
    color: "#7c6af5",
    time: "3–5 min",
    hasResult: (u: User) => !!u.asrs,
  },
  {
    id: "mctq" as TestType,
    title: "MCTQ Chronotype",
    desc: "Your biological clock and peak hours",
    color: "#10d9a0",
    time: "5–8 min",
    hasResult: (u: User) => !!u.mctq,
  },
];

/* ── Questionnaire runner ───────────────────────────── */
function QuestionRunner({
  questions,
  choices,
  onDone,
  onBack,
  title,
  color,
}: {
  questions: any[];
  choices: any[];
  onDone: (answers: number[]) => void;
  onBack: () => void;
  title: string;
  color: string;
}) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[]>(
    Array(questions.length).fill(0),
  );

  const answer = (score: number) => {
    const next = [...answers];
    next[current] = score;
    setAnswers(next);
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
    } else {
      onDone(next);
    }
  };

  const q = questions[current];
  const progress = ((current + 1) / questions.length) * 100;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Progress */}
      <div className="px-5 pt-4 pb-2">
        <div
          className="mb-1.5 flex justify-between text-xs"
          style={{ color: "var(--text-secondary)" }}
        >
          <span>{title}</span>
          <span>
            {current + 1} / {questions.length}
          </span>
        </div>
        <div
          className="h-1 overflow-hidden rounded-full"
          style={{ background: "rgb(var(--ink) / 0.08)" }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ background: color }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-sm leading-relaxed text-white mb-5">
              {q?.text ?? q?.desc ?? q?.question ?? ""}
            </p>
            <div className="space-y-2">
              {choices.map((c: any) => (
                <button
                  key={c.score}
                  onClick={() => answer(c.score)}
                  className="w-full rounded-xl px-4 py-3 text-left text-sm transition-all"
                  style={{
                    background: "rgb(var(--ink) / 0.04)",
                    border: "1px solid rgb(var(--ink) / 0.07)",
                    color: "var(--text-primary)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = `${color}18`;
                    e.currentTarget.style.borderColor = `${color}35`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgb(var(--ink) / 0.04)";
                    e.currentTarget.style.borderColor =
                      "rgb(var(--ink) / 0.07)";
                  }}
                >
                  {c.text}
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Nav */}
      <div
        className="flex items-center gap-3 px-5 py-4"
        style={{ borderTop: "1px solid rgb(var(--ink) / 0.06)" }}
      >
        <button
          onClick={() => (current > 0 ? setCurrent((c) => c - 1) : onBack())}
          className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-all"
          style={{
            background: "rgb(var(--ink) / 0.05)",
            color: "var(--text-secondary)",
          }}
        >
          <ChevronLeft className="size-4" />
          {t("Back")}
        </button>
        <div
          className="flex-1 text-center text-xs"
          style={{ color: "var(--text-secondary)" }}
        >
          {questions.length - current - 1} remaining
        </div>
      </div>
    </div>
  );
}

/* ── MCTQ simple form ───────────────────────────────── */
function MctqForm({
  onDone,
  onBack,
}: {
  onDone: (result: any) => void;
  onBack: () => void;
}) {
  const [chronotype, setChronotype] = useState<
    "Morning Lark" | "Night Owl" | "Intermediate Person"
  >("Intermediate Person");
  const [bedWork, setBedWork] = useState("23:00");
  const [wakeWork, setWakeWork] = useState("07:00");
  const [bedFree, setBedFree] = useState("01:00");
  const [wakeFree, setWakeFree] = useState("09:00");
  const [morning, setMorning] = useState(5);
  const [afternoon, setAfternoon] = useState(5);
  const [evening, setEvening] = useState(5);

  const submit = () => {
    onDone({
      start: Date.now(),
      end: Date.now(),
      time: 0,
      type: chronotype,
      cycle: {
        work_days: { bed: bedWork, wake: wakeWork },
        free_days: { bed: bedFree, wake: wakeFree },
      },
      productivity: {
        peak_focus:
          chronotype === "Morning Lark"
            ? ["08:00–12:00"]
            : chronotype === "Night Owl"
              ? ["19:00–23:00"]
              : ["10:00–14:00"],
        low_focus:
          chronotype === "Morning Lark" ? ["14:00–16:00"] : ["11:00–13:00"],
        best_work:
          chronotype === "Morning Lark"
            ? "Morning"
            : chronotype === "Night Owl"
              ? "Evening"
              : "Midday",
      },
      energy: {
        morning_alertness: morning,
        afternoon_sleepiness: afternoon,
        evening_energy: evening,
      },
    });
  };

  const inputCls =
    "w-full rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none";
  const inputStyle = {
    background: "rgb(var(--ink) / 0.04)",
    border: "1px solid rgb(var(--ink) / 0.08)",
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        {/* Chronotype */}
        <div>
          <p className="mb-2 text-sm font-medium text-white">
            {t("I am naturally a…")}
          </p>
          <div className="space-y-2">
            {(
              ["Morning Lark", "Intermediate Person", "Night Owl"] as const
            ).map((c) => (
              <button
                key={c}
                onClick={() => setChronotype(c)}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all"
                style={{
                  background:
                    chronotype === c
                      ? "rgba(16,217,160,0.12)"
                      : "rgb(var(--ink) / 0.04)",
                  border:
                    chronotype === c
                      ? "1px solid rgba(16,217,160,0.3)"
                      : "1px solid rgb(var(--ink) / 0.07)",
                  color: chronotype === c ? "#10d9a0" : "var(--text-primary)",
                }}
              >
                <div
                  className="size-4 rounded-full border-2 flex items-center justify-center"
                  style={{
                    borderColor: chronotype === c ? "#10d9a0" : "var(--text-secondary)",
                  }}
                >
                  {chronotype === c && (
                    <div
                      className="size-2 rounded-full"
                      style={{ background: "#10d9a0" }}
                    />
                  )}
                </div>
                {t(c)}
              </button>
            ))}
          </div>
        </div>

        {/* Sleep schedule */}
        <div>
          <p className="mb-2 text-sm font-medium text-white">
            {t("Work day sleep schedule")}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Bedtime", value: bedWork, onChange: setBedWork },
              { label: "Wake up", value: wakeWork, onChange: setWakeWork },
            ].map(({ label, value, onChange }) => (
              <div key={label}>
                <label
                  className="mb-1 block text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {t(label)}
                </label>
                <input
                  type="time"
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-white">
            {t("Free day sleep schedule")}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Bedtime", value: bedFree, onChange: setBedFree },
              { label: "Wake up", value: wakeFree, onChange: setWakeFree },
            ].map(({ label, value, onChange }) => (
              <div key={label}>
                <label
                  className="mb-1 block text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {t(label)}
                </label>
                <input
                  type="time"
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Energy levels */}
        <div>
          <p className="mb-2 text-sm font-medium text-white">
            {t("Typical energy levels (1–10)")}
          </p>
          {[
            {
              label: "Morning alertness",
              value: morning,
              onChange: setMorning,
            },
            {
              label: "Afternoon sleepiness",
              value: afternoon,
              onChange: setAfternoon,
            },
            { label: "Evening energy", value: evening, onChange: setEvening },
          ].map(({ label, value, onChange }) => (
            <div key={label} className="mb-3">
              <div className="flex justify-between text-xs mb-1.5">
                <span style={{ color: "var(--text-secondary)" }}>{t(label)}</span>
                <span className="text-white font-medium">{value}</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-full accent-[#10d9a0]"
              />
            </div>
          ))}
        </div>
      </div>

      <div
        className="flex gap-3 px-5 py-4"
        style={{ borderTop: "1px solid rgb(var(--ink) / 0.06)" }}
      >
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-all"
          style={{ background: "rgb(var(--ink) / 0.05)", color: "var(--text-secondary)" }}
        >
          <ChevronLeft className="size-4" />
          {t("Back")}
        </button>
        <button
          onClick={submit}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-[#fff] transition-all"
          style={{ background: "linear-gradient(135deg, #10d9a0, #4f8ef7)" }}
        >
          {t("Save Results")}
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

/* ── Main TestPanel ─────────────────────────────────── */
export default function TestPanel({ user, onUserChange, onClose }: Props) {
  const [active, setActive] = useState<TestType>(null);
  const [questions, setQuestions] = useState<any>(null);
  const [loadingQ, setLoadingQ] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const startTest = async (id: NonNullable<TestType>) => {
    if (id === "mctq") {
      setActive(id);
      return;
    }
    setLoadingQ(true);
    try {
      const data = await api.test.questions();
      setQuestions(data);
      setActive(id);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoadingQ(false);
    }
  };

  const handleDone = async (answers: number[]) => {
    if (!active) return;
    setSaving(true);
    try {
      let result: any;
      let updated: User | undefined;

      if (active === "ocean") {
        const qs = questions?.ocean?.questions ?? [];
        const rs = questions?.ocean?.results ?? [];
        result = scoreOcean(qs, answers, rs);
        updated = (await api.test.saveOcean(result)).user;
      } else if (active === "asrs") {
        const qs = questions?.asrs?.questions ?? [];
        result = scoreAsrs(qs, answers);
        updated = (await api.test.saveAsrs(result)).user;
      }

      if (updated) {
        onUserChange(updated);
        setDone(true);
        setTimeout(() => {
          setDone(false);
          setActive(null);
        }, 2000);
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleMctqDone = async (result: any) => {
    setSaving(true);
    try {
      const { user: updated } = await api.test.saveMctq(result);
      onUserChange(updated);
      setDone(true);
      setTimeout(() => {
        setDone(false);
        setActive(null);
      }, 2000);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const testInfo = TESTS.find((test) => test.id === active);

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
          <Brain className="size-5" style={{ color: "#4f8ef7" }} />
          <h2 className="font-semibold text-white">
            {active ? t(testInfo?.title ?? "") : t("Personality Tests")}
          </h2>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Saving overlay */}
      <AnimatePresence>
        {saving && (
          <motion.div
            className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3"
            style={{ background: "var(--card)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Loader2 className="size-8 animate-spin" style={{ color: "#4f8ef7" }} />
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{t("Saving results…")}</p>
          </motion.div>
        )}
        {done && (
          <motion.div
            className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3"
            style={{ background: "var(--card)" }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <CheckCircle2 className="size-12" style={{ color: "#10d9a0" }} />
            <p className="text-base font-semibold text-white">{t("Results saved!")}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      {!active ? (
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            {t("Complete these tests to unlock your personalized schedule. Your results improve over time.")}
          </p>
          {TESTS.map((test) => {
            const completed = test.hasResult(user);
            return (
              <button
                key={test.id!}
                onClick={() => startTest(test.id!)}
                disabled={loadingQ}
                className="flex w-full items-start gap-4 rounded-xl p-4 text-left transition-all disabled:opacity-50"
                style={{
                  background: "rgb(var(--ink) / 0.03)",
                  border: "1px solid rgb(var(--ink) / 0.07)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = `${test.color}0d`;
                  e.currentTarget.style.borderColor = `${test.color}25`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgb(var(--ink) / 0.03)";
                  e.currentTarget.style.borderColor = "rgb(var(--ink) / 0.07)";
                }}
              >
                <div
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    background: `${test.color}18`,
                    border: `1px solid ${test.color}30`,
                  }}
                >
                  <Brain className="size-5" style={{ color: test.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-white">{t(test.title)}</p>
                    {completed && (
                      <CheckCircle2
                        className="size-3.5 shrink-0"
                        style={{ color: "#10d9a0" }}
                      />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                    {t(test.desc)}
                  </p>
                  <p className="mt-1.5 text-xs" style={{ color: test.color }}>
                    {test.time} · {completed ? t("Retake") : t("Start")}
                  </p>
                </div>
                <ChevronRight
                  className="size-4 shrink-0 mt-1"
                  style={{ color: "var(--text-secondary)" }}
                />
              </button>
            );
          })}
        </div>
      ) : active === "mctq" ? (
        <MctqForm onDone={handleMctqDone} onBack={() => setActive(null)} />
      ) : questions ? (
        <QuestionRunner
          questions={
            active === "ocean"
              ? (questions.ocean?.questions ?? [])
              : (questions.asrs?.questions ?? [])
          }
          choices={
            active === "ocean"
              ? (questions.ocean?.choices?.plus ?? [])
              // ASRS uses "options" with "value" key — normalise to "score"
              : (questions.asrs?.options ?? []).map((o: any) => ({ ...o, score: o.value }))
          }
          onDone={handleDone}
          onBack={() => setActive(null)}
          title={t(testInfo?.title ?? "")}
          color={testInfo?.color ?? "#4f8ef7"}
        />
      ) : (
        <div className="flex flex-1 items-center justify-center">
          <Loader2
            className="size-6 animate-spin"
            style={{ color: "#4f8ef7" }}
          />
        </div>
      )}
    </motion.div>
  );
}
