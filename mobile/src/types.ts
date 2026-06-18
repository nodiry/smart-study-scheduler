export interface User {
  _id: string;
  email: string;
  username?: string;
  camera: { status: boolean; auto: boolean };
  subjects: Subject[];
  ocean: OceanResult | null;
  asrs: AsrsResult | null;
  mctq: MctqResult | null;
}

export interface Subject {
  name: string;
  type: string;
  study_flow: string[];
  week: Record<string, boolean>;
  time_available: number;
  time_spent: number;
  added: number;
}

export interface OceanResult {
  start: number;
  end: number;
  type: string;
  domains: string;
  title: string;
  desc: string;
  score: { domain: string; facets: number[]; score: number }[];
}

export interface AsrsResult {
  start: number;
  end: number;
  assessment: string;
  inattentive: number;
  impulsive: number;
  combined: boolean;
}

export interface MctqResult {
  start: number;
  end: number;
  type: 'Morning Lark' | 'Night Owl' | 'Intermediate Person';
  cycle: {
    work_days: { bed: string; wake: string };
    free_days: { bed: string; wake: string };
  };
  productivity: {
    peak_focus: string[];
    low_focus: string[];
    best_work: string;
  };
  energy: {
    morning_alertness: number;
    afternoon_sleepiness: number;
    evening_energy: number;
  };
}

export interface ScheduleBlock {
  day: string;
  start: string;
  end: string;
  subject: string;
  type: string;
  color: string;
}
