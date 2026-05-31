import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Save, Loader2, Plus, Trash2, AlertTriangle, Globe, Camera } from "lucide-react";
import { toast } from "sonner";
import { api, token } from "../../api";
import { getLang, setLang, LANGS, t, type Lang } from "../../lib/i18n";
import type { User as UserType, Subject } from "../../types";

const FLOWS = ["learning", "practice", "review", "research", "memorization", "discussion"] as const;
const DAY = ["M", "T", "W", "T", "F", "S", "S"];
const LANG_LABELS: Record<Lang, string> = { ko: "한국어", en: "English", ru: "Русский" };

interface Props {
  user: UserType;
  onUserChange: (u: UserType | null) => void;
  onClose: () => void;
}

export default function ProfilePanel({ user, onUserChange, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>(user.subjects ?? []);
  const [newSubject, setNewSubject] = useState("");
  const [lang, setLangState] = useState<Lang>(getLang());
  const [showDelete, setShowDelete] = useState(false);
  const [cameraAuto, setCameraAuto] = useState(user.camera?.auto ?? false);

  const save = async () => {
    setLoading(true);
    try {
      const { user: updated } = await api.user.update({
        subjects,
        camera: { status: user.camera?.status ?? false, auto: cameraAuto },
      } as any);
      onUserChange(updated);
      toast.success(t("saveProfile"));
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLangChange = (l: Lang) => {
    setLangState(l);
    setLang(l);
    // force re-render of parent by notifying — no server save needed
    toast.success(LANG_LABELS[l]);
  };

  const deleteAccount = async () => {
    try {
      await api.user.delete();
      token.clear();
      onUserChange(null);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const addSubject = () => {
    const name = newSubject.trim();
    if (!name) return;
    setSubjects((p) => [
      ...p,
      { name, type: "general", study_flow: ["learning"],
        week: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: false, 7: false },
        time_available: 60, time_spent: 0, added: Date.now() },
    ]);
    setNewSubject("");
  };

  const removeSubject = (i: number) => setSubjects((p) => p.filter((_, k) => k !== i));

  const toggleDay = (si: number, d: number) =>
    setSubjects((p) => p.map((s, i) => i !== si ? s : { ...s, week: { ...s.week, [d]: !s.week?.[d] } }));

  const toggleFlow = (si: number, fl: string) =>
    setSubjects((p) => p.map((s, i) => {
      if (i !== si) return s;
      const has = s.study_flow.includes(fl);
      return { ...s, study_flow: has ? s.study_flow.filter((f) => f !== fl) : [...s.study_flow, fl] };
    }));

  const inputStyle = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
  };
  const focusHandlers = {
    onFocus: (e: React.FocusEvent<HTMLInputElement>) =>
      (e.currentTarget.style.borderColor = "rgba(79,142,247,0.4)"),
    onBlur: (e: React.FocusEvent<HTMLInputElement>) =>
      (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"),
  };

  return (
    <motion.div
      className="absolute inset-y-0 right-0 z-20 flex w-96 flex-col shadow-2xl shadow-black/50"
      style={{ background: "#0f1628", borderLeft: "1px solid rgba(255,255,255,0.07)" }}
      initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 30, stiffness: 280 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-2.5">
          <User className="size-5" style={{ color: "#4f8ef7" }} />
          <h2 className="font-semibold text-white">{t("profile")}</h2>
        </div>
        <button onClick={onClose}
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-white/10 hover:text-white">
          <X className="size-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* Email */}
          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: "#8899bb" }}>
              {t("email")}
            </label>
            <div className="rounded-xl px-4 py-2.5 text-sm" style={{ ...inputStyle, color: "#8899bb" }}>
              {user.email}
            </div>
          </div>

          {/* Language */}
          <div>
            <label className="mb-3 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider"
              style={{ color: "#8899bb" }}>
              <Globe className="size-3" /> {t("language")}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {LANGS.map((l) => (
                <button key={l} onClick={() => handleLangChange(l)}
                  className="rounded-xl py-2.5 text-sm font-medium transition-all"
                  style={{
                    background: lang === l ? "rgba(79,142,247,0.15)" : "rgba(255,255,255,0.04)",
                    color: lang === l ? "#4f8ef7" : "#8899bb",
                    border: lang === l ? "1px solid rgba(79,142,247,0.3)" : "1px solid rgba(255,255,255,0.07)",
                  }}>
                  {LANG_LABELS[l]}
                </button>
              ))}
            </div>
          </div>

          {/* Camera auto-start */}
          <div>
            <label className="mb-3 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider"
              style={{ color: "#8899bb" }}>
              <Camera className="size-3" /> Focus Tracking
            </label>
            <div className="flex items-center justify-between rounded-xl px-4 py-3"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <span className="text-sm text-white">Auto-start camera with session</span>
              <button
                onClick={() => setCameraAuto((v) => !v)}
                className="relative h-5 w-9 rounded-full transition-colors"
                style={{
                  background: cameraAuto
                    ? "linear-gradient(135deg, #4f8ef7, #7c6af5)"
                    : "rgba(255,255,255,0.12)",
                }}
              >
                <motion.div
                  className="absolute top-0.5 size-4 rounded-full bg-white shadow"
                  animate={{ left: cameraAuto ? "calc(100% - 18px)" : "2px" }}
                  transition={{ type: "spring", damping: 20, stiffness: 300 }}
                />
              </button>
            </div>
          </div>

          {/* Subjects */}
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-wider" style={{ color: "#8899bb" }}>
              {t("studySubjects")}
            </p>
            <div className="space-y-3">
              {subjects.map((s, i) => (
                <div key={i} className="rounded-xl p-3"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{s.name}</span>
                    <button onClick={() => removeSubject(i)}
                      className="rounded-lg p-1 transition-colors hover:bg-red-500/10">
                      <Trash2 className="size-3.5" style={{ color: "#ff4d6a" }} />
                    </button>
                  </div>
                  {/* Days */}
                  <div className="mb-2 flex gap-1">
                    {DAY.map((d, di) => (
                      <button key={di} onClick={() => toggleDay(i, di + 1)}
                        className="flex size-6 items-center justify-center rounded-md text-xs font-medium transition-all"
                        style={{
                          background: s.week?.[di + 1] ? "rgba(79,142,247,0.2)" : "rgba(255,255,255,0.04)",
                          color: s.week?.[di + 1] ? "#4f8ef7" : "#8899bb",
                          border: s.week?.[di + 1] ? "1px solid rgba(79,142,247,0.3)" : "1px solid rgba(255,255,255,0.06)",
                        }}>
                        {d}
                      </button>
                    ))}
                  </div>
                  {/* Flows */}
                  <div className="flex flex-wrap gap-1">
                    {FLOWS.map((f) => (
                      <button key={f} onClick={() => toggleFlow(i, f)}
                        className="rounded-md px-2 py-0.5 text-xs transition-all"
                        style={{
                          background: s.study_flow.includes(f) ? "rgba(124,106,245,0.2)" : "rgba(255,255,255,0.04)",
                          color: s.study_flow.includes(f) ? "#7c6af5" : "#8899bb",
                          border: s.study_flow.includes(f) ? "1px solid rgba(124,106,245,0.3)" : "1px solid rgba(255,255,255,0.06)",
                        }}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {/* Add subject */}
            <div className="mt-3 flex gap-2">
              <input value={newSubject} onChange={(e) => setNewSubject(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSubject())}
                placeholder={t("addSubject")}
                className="flex-1 rounded-xl px-3 py-2.5 text-sm text-white placeholder-[#8899bb] focus:outline-none"
                style={inputStyle} {...focusHandlers} />
              <button onClick={addSubject}
                className="flex size-10 shrink-0 items-center justify-center rounded-xl transition-all hover:opacity-80"
                style={{ background: "linear-gradient(135deg, #4f8ef7, #7c6af5)" }}>
                <Plus className="size-4 text-white" />
              </button>
            </div>
          </div>

          {/* Delete account */}
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-wider" style={{ color: "#ff4d6a" }}>
              Danger Zone
            </p>
            <AnimatePresence mode="wait">
              {showDelete ? (
                <motion.div key="confirm" className="rounded-xl p-4 space-y-3"
                  style={{ background: "rgba(255,77,106,0.07)", border: "1px solid rgba(255,77,106,0.2)" }}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="size-4" style={{ color: "#ff4d6a" }} />
                    <p className="text-sm font-medium" style={{ color: "#ff4d6a" }}>{t("deleteConfirm")}</p>
                  </div>
                  <p className="text-xs" style={{ color: "#8899bb" }}>{t("deleteWarn")}</p>
                  <div className="flex gap-2">
                    <button onClick={deleteAccount}
                      className="flex-1 rounded-lg py-2 text-sm font-medium text-white"
                      style={{ background: "#ff4d6a" }}>{t("delete")}</button>
                    <button onClick={() => setShowDelete(false)}
                      className="flex-1 rounded-lg py-2 text-sm font-medium"
                      style={{ background: "rgba(255,255,255,0.06)", color: "#8899bb" }}>{t("cancel")}</button>
                  </div>
                </motion.div>
              ) : (
                <motion.button key="btn" onClick={() => setShowDelete(true)}
                  className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-all"
                  style={{ background: "rgba(255,77,106,0.07)", border: "1px solid rgba(255,77,106,0.15)", color: "#ff4d6a" }}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Trash2 className="size-4" /> {t("deleteAccount")}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Save footer */}
        <div className="p-5" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <button onClick={save} disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white transition-all disabled:opacity-50"
            style={{ background: "linear-gradient(135deg, #4f8ef7, #7c6af5)" }}>
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {t("saveProfile")}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
