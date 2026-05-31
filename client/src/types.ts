export interface User {
  _id: string;
  email: string;
  username?: string;
  did?: string;
  camera: { status: boolean; auto: boolean };
  subjects: Subject[];
  ocean: OceanResult;
  asrs: AsrsResult;
  mctq: MctqResult;
  createdAt: number;
  modifiedAt: number;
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
// if u look into the ocean json coming from the server, it has questions obj and metada obj, metadada has langs and each lang for
// example en has domains[] and results[] domains is the text description of the domains and details but the real deal here is the results[]
// it holds type:string that has 5 chars OCEAN and this has 32 combinations if am not mistaken and each obj has title, domains, desc, type,
// your task is to also save the results by comparing type coming from calculateOCean and then save it in the backend
export interface OceanResult {
  start: number;
  end: number;
  type: string;
  domains: string; // this is a string and is not related to score array, it's a simple string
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
  type: "Morning Lark" | "Night Owl" | "Intermediate Person";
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

export type Panel = "tests" | "schedule" | "profile" | "settings" | null;

export interface ScheduleBlock {
  day: string;
  start: string;
  end: string;
  subject: string;
  type: string;
  color: string;
}
