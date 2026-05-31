import type { User, ScheduleBlock } from "../types";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const PEAK_HOURS: Record<string, [string, string]> = {
  "Morning Lark": ["08:30", "10:00"],
  "Night Owl": ["19:00", "20:30"],
  "Intermediate Person": ["10:00", "11:30"],
};

const SECONDARY_HOURS: Record<string, [string, string]> = {
  "Morning Lark": ["14:00", "15:30"],
  "Night Owl": ["14:00", "16:00"],
  "Intermediate Person": ["15:00", "16:30"],
};

const TYPE_COLORS: Record<string, string> = {
  learning: "#4f8ef7",
  practice: "#10d9a0",
  review: "#7c6af5",
  research: "#f7a14f",
  memorization: "#ff4d6a",
  discussion: "#64d9f7",
};

function addMinutes(time: string, mins: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + mins;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function generateSchedule(user: User): ScheduleBlock[] {
  const latestMctq = user.mctq;
  const latestOcean = user.ocean;
  const chronotype = latestMctq?.type ?? "Intermediate Person";

  const cScore = latestOcean?.score?.find((s) => s.domain === "C")?.score ?? 50;
  const sessionMins = cScore > 65 ? 90 : cScore > 45 ? 60 : 45;

  const blocks: ScheduleBlock[] = [];

  for (const subject of user.subjects ?? []) {
    const flow = subject.study_flow ?? ["learning"];
    let flowIdx = 0;

    for (let dayNum = 1; dayNum <= 7; dayNum++) {
      if (!subject.week?.[dayNum]) continue;
      const dayName = DAYS[dayNum - 1];

      for (const [peakStart] of [
        PEAK_HOURS[chronotype],
        SECONDARY_HOURS[chronotype],
      ] as [string, string][]) {
        if (flowIdx >= flow.length) break;
        const type = flow[flowIdx % flow.length];
        blocks.push({
          day: dayName,
          start: peakStart,
          end: addMinutes(peakStart, sessionMins),
          subject: subject.name,
          type,
          color: TYPE_COLORS[type] ?? "#4f8ef7",
        });
        flowIdx++;
      }
    }
  }

  return blocks;
}

export function getChronotypeLabel(user: User): string {
  return user.mctq?.type ?? "Not assessed";
}

export function getPeakHours(user: User): string {
  const c = user.mctq?.type ?? "Intermediate Person";
  const [s, e] = PEAK_HOURS[c];
  return `${s} – ${e}`;
}

export function getOceanProfile(
  user: User,
): { domain: string; score: number; label: string }[] {
  const latest = user.ocean;
  if (!latest) return [];
  const labels: Record<string, string> = {
    O: "Openness",
    C: "Conscientiousness",
    E: "Extraversion",
    A: "Agreeableness",
    N: "Neuroticism",
  };
  return latest.score.map((s) => ({
    domain: s.domain,
    score: s.score,
    label: labels[s.domain] ?? s.domain,
  }));
}
