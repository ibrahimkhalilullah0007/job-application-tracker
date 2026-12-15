import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Application, Priority, Stage, WorkType } from "./logic";

// Database layer for the job application tracker.
//
// Two modes, decided once from the environment:
// 1. Demo mode, the default for the live portfolio link. No Supabase keys are
//    set, so records stay in browser localStorage exactly as before and the
//    interface says so plainly. Nothing leaves the visitor browser.
// 2. Supabase mode. When VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set
//    (see .env.example), records can be read and written through the
//    applications table created by supabase/schema.sql, where row level
//    security keeps every user able to touch only their own rows.
//
// Keys are never written in code. The anon key belongs in the environment of
// whoever runs the app, and the service role key must never reach a browser.

export type DatabaseMode = "demo" | "supabase";

export interface SupabaseConfig {
  mode: DatabaseMode;
  url: string | null;
  anonKey: string | null;
}

interface EnvLike {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
}

const placeholderValues = ["your-project", "your-anon-key", "example", "changeme"];

function cleanValue(value: string | undefined): string | null {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (placeholderValues.some((word) => lower.includes(word))) return null;
  return trimmed;
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

// Pure and unit tested: decides the mode from raw environment values.
// Both values must be present and the URL must be a real https address,
// otherwise the app stays in demo mode instead of failing at runtime.
export function resolveSupabaseConfig(env: EnvLike): SupabaseConfig {
  const url = cleanValue(env.VITE_SUPABASE_URL);
  const anonKey = cleanValue(env.VITE_SUPABASE_ANON_KEY);
  if (!url || !anonKey || !isHttpsUrl(url)) {
    return { mode: "demo", url: null, anonKey: null };
  }
  return { mode: "supabase", url, anonKey };
}

export const supabaseConfig: SupabaseConfig = resolveSupabaseConfig({
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
});

export const databaseMode: DatabaseMode = supabaseConfig.mode;

export function databaseModeLabel(mode: DatabaseMode): string {
  return mode === "supabase" ? "Supabase database connected" : "Demo mode, records stay in this browser";
}

let client: SupabaseClient | null = null;

// Lazy singleton. Returns null in demo mode so callers can fall back cleanly.
export function getSupabaseClient(): SupabaseClient | null {
  if (supabaseConfig.mode !== "supabase" || !supabaseConfig.url || !supabaseConfig.anonKey) {
    return null;
  }
  if (!client) {
    client = createClient(supabaseConfig.url, supabaseConfig.anonKey);
  }
  return client;
}

// Row shape of the applications table in supabase/schema.sql. Column names
// use snake case, the app model uses camel case, and these two pure functions
// are the only place that knows both spellings.
export interface ApplicationRow {
  id: number;
  owner_id: string;
  company: string;
  role: string;
  stage: Stage;
  applied_date: string;
  next_step: string;
  next_date: string;
  location: string;
  work_type: WorkType;
  source: string;
  salary: string;
  priority: Priority;
  note: string;
}

export function toApplicationRow(application: Application, ownerId: string): ApplicationRow {
  return {
    id: application.id,
    owner_id: ownerId,
    company: application.company,
    role: application.role,
    stage: application.stage,
    applied_date: application.appliedDate,
    next_step: application.nextStep,
    next_date: application.nextDate,
    location: application.location,
    work_type: application.workType,
    source: application.source,
    salary: application.salary,
    priority: application.priority,
    note: application.note,
  };
}

export function fromApplicationRow(row: ApplicationRow): Application {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    stage: row.stage,
    appliedDate: row.applied_date,
    nextStep: row.next_step,
    nextDate: row.next_date,
    location: row.location,
    workType: row.work_type,
    source: row.source,
    salary: row.salary,
    priority: row.priority,
    note: row.note,
  };
}

// Repository calls. Each one returns a plain result instead of throwing, so
// the interface can keep the local copy and tell the visitor what happened.
// In demo mode they report demo mode and change nothing.
export type RepositoryResult<T> =
  { ok: true; mode: "supabase"; data: T } | { ok: false; mode: DatabaseMode; message: string };

export async function listApplications(ownerId: string): Promise<RepositoryResult<Application[]>> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { ok: false, mode: "demo", message: "Demo mode is on, so records are read from this browser." };
  }
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("owner_id", ownerId)
    .order("next_date", { ascending: true });
  if (error) {
    return { ok: false, mode: "supabase", message: "Could not load applications from the database: " + error.message };
  }
  return { ok: true, mode: "supabase", data: (data as ApplicationRow[]).map(fromApplicationRow) };
}

export async function saveApplication(
  application: Application,
  ownerId: string,
): Promise<RepositoryResult<Application>> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { ok: false, mode: "demo", message: "Demo mode is on, so the record is kept in this browser only." };
  }
  const { data, error } = await supabase
    .from("applications")
    .upsert(toApplicationRow(application, ownerId))
    .select()
    .single();
  if (error) {
    return { ok: false, mode: "supabase", message: "Could not save the application to the database: " + error.message };
  }
  return { ok: true, mode: "supabase", data: fromApplicationRow(data as ApplicationRow) };
}

export async function deleteApplication(id: number, ownerId: string): Promise<RepositoryResult<number>> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { ok: false, mode: "demo", message: "Demo mode is on, so the record is removed from this browser only." };
  }
  const { error } = await supabase.from("applications").delete().eq("id", id).eq("owner_id", ownerId);
  if (error) {
    return {
      ok: false,
      mode: "supabase",
      message: "Could not delete the application from the database: " + error.message,
    };
  }
  return { ok: true, mode: "supabase", data: id };
}
