export type Stage = "Saved" | "Applied" | "Screening" | "Interview" | "Offer" | "Closed";
export type WorkType = "Remote" | "Hybrid" | "On site";
export type Priority = "High" | "Medium" | "Low";

export interface Application {
  id: number;
  company: string;
  role: string;
  stage: Stage;
  appliedDate: string;
  nextStep: string;
  nextDate: string;
  location: string;
  workType: WorkType;
  source: string;
  salary: string;
  priority: Priority;
  note: string;
}

export const STAGES: Stage[] = ["Saved", "Applied", "Screening", "Interview", "Offer", "Closed"];
export const WORK_TYPES: WorkType[] = ["Remote", "Hybrid", "On site"];
export const PRIORITIES: Priority[] = ["High", "Medium", "Low"];
export const SOURCES = [
  "Sample job board",
  "Sample referral",
  "Sample company site",
  "Sample recruiter outreach",
  "Sample community post",
];

export function dateOffset(days: number, from: Date = new Date()): string {
  const date = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

export function percent(part: number, whole: number): number {
  if (whole === 0) return 0;
  return Math.round((part / whole) * 100);
}

export function stageAfter(stage: Stage, direction: 1 | -1): Stage | null {
  const index = STAGES.indexOf(stage) + direction;
  if (index < 0 || index >= STAGES.length) return null;
  return STAGES[index];
}

export interface ConversionStats {
  total: number;
  sent: number;
  screeningPlus: number;
  interviewPlus: number;
  offers: number;
  active: number;
}

export function conversionStats(applications: Application[]): ConversionStats {
  return {
    total: applications.length,
    sent: applications.filter((item) => item.stage !== "Saved").length,
    screeningPlus: applications.filter((item) => ["Screening", "Interview", "Offer"].includes(item.stage)).length,
    interviewPlus: applications.filter((item) => ["Interview", "Offer"].includes(item.stage)).length,
    offers: applications.filter((item) => item.stage === "Offer").length,
    active: applications.filter((item) => item.stage !== "Closed").length,
  };
}

export type DueState = "overdue" | "today" | "soon" | "later" | "none";

export function dueState(item: Application, today: string, soonUntil: string): DueState {
  if (!item.nextDate || item.stage === "Closed") return "none";
  if (item.nextDate < today) return "overdue";
  if (item.nextDate === today) return "today";
  if (item.nextDate <= soonUntil) return "soon";
  return "later";
}

export interface ReminderGroups {
  overdue: Application[];
  dueToday: Application[];
  dueSoon: Application[];
  reminders: Application[];
}

export function reminderGroups(applications: Application[], today: string, soonUntil: string): ReminderGroups {
  const byState = (state: DueState) => applications.filter((item) => dueState(item, today, soonUntil) === state);
  const overdue = byState("overdue");
  const dueToday = byState("today");
  const dueSoon = byState("soon");
  const reminders = [...overdue, ...dueToday, ...dueSoon].sort((a, b) => a.nextDate.localeCompare(b.nextDate));
  return { overdue, dueToday, dueSoon, reminders };
}

export interface SourceRow {
  source: string;
  tracked: number;
  interviews: number;
  rate: number;
}

export function sourcePerformance(applications: Application[], sources: string[] = SOURCES): SourceRow[] {
  return sources
    .map((source) => {
      const rows = applications.filter((item) => item.source === source);
      const interviews = rows.filter((item) => ["Interview", "Offer"].includes(item.stage)).length;
      return { source, tracked: rows.length, interviews, rate: percent(interviews, rows.length) };
    })
    .filter((row) => row.tracked > 0);
}

export interface WeekDay {
  date: string;
  label: string;
  sentCount: number;
  dueCount: number;
}

export function weeklyActivity(applications: Application[], today: Date = new Date()): WeekDay[] {
  return Array.from({ length: 7 }, (_, index) => {
    const date = dateOffset(index - 6, today);
    const sentCount = applications.filter((item) => item.appliedDate === date).length;
    const dueCount = applications.filter((item) => item.nextDate === date && item.stage !== "Closed").length;
    const label = new Date(date + "T00:00:00").toLocaleDateString("en-GB", {
      weekday: "short",
    });
    return { date, label, sentCount, dueCount };
  });
}

export interface ApplicationDraft {
  company: string;
  role: string;
  stage: Stage;
  appliedDate: string;
  nextStep: string;
  nextDate: string;
}

export function validateApplication(draft: ApplicationDraft, today: string): Record<string, string> {
  const errors: Record<string, string> = {};
  if (draft.company.trim().length < 2) errors.company = "Please enter the company name.";
  if (draft.role.trim().length < 2) errors.role = "Please enter the role title.";
  if (draft.stage !== "Saved" && !draft.appliedDate) {
    errors.appliedDate = "Please add the applied date for this stage, or choose Saved.";
  }
  if (draft.appliedDate && draft.appliedDate > today) {
    errors.appliedDate = "The applied date cannot be in the future.";
  }
  if (draft.nextStep.trim().length < 3) {
    errors.nextStep = "Please add the next step so nothing slips.";
  }
  if (draft.stage !== "Closed" && !draft.nextDate) {
    errors.nextDate = "Please date the next step, or close the record.";
  }
  return errors;
}

export function moveApplication(applications: Application[], id: number, stage: Stage, today: string): Application[] {
  return applications.map((entry) =>
    entry.id === id
      ? {
          ...entry,
          stage,
          appliedDate: entry.appliedDate || (stage === "Saved" ? "" : today),
        }
      : entry,
  );
}
