import AsyncStorage from '@react-native-async-storage/async-storage';

const FRAMES_KEY   = 'ss_frames';
const SUMMARY_KEY  = 'ss_summaries';
const MAX_SUMMARIES = 30;

export interface Frame { ts: number; focus: number; }
export interface HourSummary { hour: number; avgFocus: number; count: number; }
export interface DaySummary {
  date: string;
  subject: string;
  hours: HourSummary[];
  peakFocusHour: number;
  avgFocus: number;
}

function today(): string { return new Date().toISOString().slice(0, 10); }

export async function recordFrame(f: Frame): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(FRAMES_KEY);
    const frames: Frame[] = raw ? JSON.parse(raw) : [];
    frames.push(f);
    if (frames.length > 3600) frames.splice(0, frames.length - 3600);
    await AsyncStorage.setItem(FRAMES_KEY, JSON.stringify(frames));
  } catch {}
}

export async function flushSession(subject: string): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(FRAMES_KEY);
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
      date: today(), subject, hours,
      peakFocusHour: peak?.hour ?? 9,
      avgFocus: Math.round(overall),
    };

    const raw2 = await AsyncStorage.getItem(SUMMARY_KEY);
    const summaries: DaySummary[] = raw2 ? JSON.parse(raw2) : [];
    const idx = summaries.findIndex((s) => s.date === today() && s.subject === subject);
    if (idx >= 0) summaries[idx] = summary;
    else summaries.push(summary);
    summaries.sort((a, b) => a.date.localeCompare(b.date));
    if (summaries.length > MAX_SUMMARIES) summaries.splice(0, summaries.length - MAX_SUMMARIES);

    await AsyncStorage.setItem(SUMMARY_KEY, JSON.stringify(summaries));
    await AsyncStorage.removeItem(FRAMES_KEY);
  } catch {}
}

export async function getFocusInsights(): Promise<{ hour: number; avgFocus: number }[]> {
  try {
    const raw = await AsyncStorage.getItem(SUMMARY_KEY);
    const summaries: DaySummary[] = raw ? JSON.parse(raw) : [];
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
