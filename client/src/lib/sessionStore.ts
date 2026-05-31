const FRAMES_KEY = "ss_frames";
const SUMMARY_KEY = "ss_summaries";
const MAX_SUMMARIES = 30; // days

export interface Frame {
  ts: number;
  focus: number;
  yaw: number;
  pitch: number;
}

export interface HourSummary {
  hour: number;
  avgFocus: number;
  count: number;
}

export interface DaySummary {
  date: string; // YYYY-MM-DD
  subject: string;
  hours: HourSummary[];
  peakFocusHour: number;
  avgFocus: number;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

// Called ~every second during a session
export function recordFrame(f: Frame): void {
  try {
    const raw = localStorage.getItem(FRAMES_KEY);
    const frames: Frame[] = raw ? JSON.parse(raw) : [];
    frames.push(f);
    // Keep at most 3600 frames (~1 hour) in memory
    if (frames.length > 3600) frames.splice(0, frames.length - 3600);
    localStorage.setItem(FRAMES_KEY, JSON.stringify(frames));
  } catch {}
}

// Compress current frames into a day summary and persist
export function flushSession(subject: string): void {
  try {
    const raw = localStorage.getItem(FRAMES_KEY);
    const frames: Frame[] = raw ? JSON.parse(raw) : [];
    if (frames.length < 5) return;

    const byHour: Record<number, number[]> = {};
    for (const f of frames) {
      const h = new Date(f.ts).getHours();
      (byHour[h] ??= []).push(f.focus);
    }

    const hours: HourSummary[] = Object.entries(byHour).map(([h, scores]) => ({
      hour: Number(h),
      avgFocus: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      count: scores.length,
    }));

    const overall = hours.reduce((a, h) => a + h.avgFocus * h.count, 0) /
      hours.reduce((a, h) => a + h.count, 0);
    const peak = hours.reduce((a, b) => (a.avgFocus > b.avgFocus ? a : b), hours[0]);

    const summary: DaySummary = {
      date: today(),
      subject,
      hours,
      peakFocusHour: peak?.hour ?? 9,
      avgFocus: Math.round(overall),
    };

    const summaries: DaySummary[] = JSON.parse(
      localStorage.getItem(SUMMARY_KEY) ?? "[]"
    );
    // Replace today's entry or append
    const idx = summaries.findIndex((s) => s.date === today() && s.subject === subject);
    if (idx >= 0) summaries[idx] = summary;
    else summaries.push(summary);
    // Keep last N days
    summaries.sort((a, b) => a.date.localeCompare(b.date));
    if (summaries.length > MAX_SUMMARIES) summaries.splice(0, summaries.length - MAX_SUMMARIES);

    localStorage.setItem(SUMMARY_KEY, JSON.stringify(summaries));
    localStorage.removeItem(FRAMES_KEY);
  } catch {}
}

// Get per-hour focus insights across all sessions
export function getFocusInsights(): { hour: number; avgFocus: number }[] {
  try {
    const summaries: DaySummary[] = JSON.parse(
      localStorage.getItem(SUMMARY_KEY) ?? "[]"
    );
    if (!summaries.length) return [];

    const byHour: Record<number, number[]> = {};
    for (const s of summaries) {
      for (const h of s.hours) {
        (byHour[h.hour] ??= []).push(h.avgFocus);
      }
    }

    return Object.entries(byHour)
      .map(([h, scores]) => ({
        hour: Number(h),
        avgFocus: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      }))
      .sort((a, b) => a.hour - b.hour);
  } catch {
    return [];
  }
}

// Top N peak focus hours (returns hour numbers like 9, 14, 19)
export function getPeakFocusHours(n = 3): number[] {
  return getFocusInsights()
    .sort((a, b) => b.avgFocus - a.avgFocus)
    .slice(0, n)
    .map((h) => h.hour);
}
