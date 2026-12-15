import { describe, expect, it } from "vitest";
import type { Application } from "./logic";
import { databaseModeLabel, fromApplicationRow, resolveSupabaseConfig, toApplicationRow } from "./supabase";

const sampleApplication: Application = {
  id: 7,
  company: "Sample Company Seven",
  role: "SEO Specialist",
  stage: "Interview",
  appliedDate: "2026-12-10",
  nextStep: "Prepare for the panel interview",
  nextDate: "2026-12-18",
  location: "Remote",
  workType: "Remote",
  source: "Sample job board",
  salary: "$2,500 a month",
  priority: "High",
  note: "Sample record for tests.",
};

describe("resolveSupabaseConfig", () => {
  it("stays in demo mode when no keys are set", () => {
    expect(resolveSupabaseConfig({}).mode).toBe("demo");
    expect(resolveSupabaseConfig({ VITE_SUPABASE_URL: "", VITE_SUPABASE_ANON_KEY: "" }).mode).toBe("demo");
  });

  it("stays in demo mode when only one value is set", () => {
    expect(resolveSupabaseConfig({ VITE_SUPABASE_URL: "https://abc.supabase.co" }).mode).toBe("demo");
    expect(resolveSupabaseConfig({ VITE_SUPABASE_ANON_KEY: "anon-key-value" }).mode).toBe("demo");
  });

  it("rejects placeholder values and non https urls", () => {
    expect(
      resolveSupabaseConfig({
        VITE_SUPABASE_URL: "https://your-project.supabase.co",
        VITE_SUPABASE_ANON_KEY: "your-anon-key",
      }).mode,
    ).toBe("demo");
    expect(
      resolveSupabaseConfig({ VITE_SUPABASE_URL: "http://abc.supabase.co", VITE_SUPABASE_ANON_KEY: "key" }).mode,
    ).toBe("demo");
    expect(resolveSupabaseConfig({ VITE_SUPABASE_URL: "not a url", VITE_SUPABASE_ANON_KEY: "key" }).mode).toBe("demo");
  });

  it("uses supabase mode when both real values are present", () => {
    const config = resolveSupabaseConfig({
      VITE_SUPABASE_URL: " https://abc.supabase.co ",
      VITE_SUPABASE_ANON_KEY: " anon-key-value ",
    });
    expect(config).toEqual({ mode: "supabase", url: "https://abc.supabase.co", anonKey: "anon-key-value" });
  });
});

describe("application row mapping", () => {
  it("maps the app model to snake case columns with the owner attached", () => {
    const row = toApplicationRow(sampleApplication, "owner-123");
    expect(row.owner_id).toBe("owner-123");
    expect(row.applied_date).toBe("2026-12-10");
    expect(row.next_step).toBe("Prepare for the panel interview");
    expect(row.work_type).toBe("Remote");
  });

  it("round trips an application through its row shape unchanged", () => {
    expect(fromApplicationRow(toApplicationRow(sampleApplication, "owner-123"))).toEqual(sampleApplication);
  });
});

describe("databaseModeLabel", () => {
  it("labels demo mode plainly so visitors know data stays local", () => {
    expect(databaseModeLabel("demo")).toContain("Demo mode");
    expect(databaseModeLabel("supabase")).toContain("Supabase");
  });
});
