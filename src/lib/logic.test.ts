import { describe, expect, it } from "vitest";
import {
  conversionStats,
  dateOffset,
  dueState,
  moveApplication,
  percent,
  reminderGroups,
  sourcePerformance,
  stageAfter,
  validateApplication,
  weeklyActivity,
  type Application,
  type Stage,
} from "./logic";

function app(partial: Partial<Application>): Application {
  return {
    id: 1,
    company: "Sample Company Test",
    role: "Developer",
    stage: "Applied",
    appliedDate: "2026-12-10",
    nextStep: "Follow up",
    nextDate: "2026-12-14",
    location: "Remote",
    workType: "Remote",
    source: "Sample job board",
    salary: "",
    priority: "Medium",
    note: "",
    ...partial,
  };
}

describe("dateOffset", () => {
  it("moves forward and backward across month ends", () => {
    const base = new Date(2026, 0, 31);
    expect(dateOffset(1, base)).toBe("2026-02-01");
    expect(dateOffset(-1, base)).toBe("2026-01-30");
    expect(dateOffset(0, base)).toBe("2026-01-31");
  });
});

describe("stage transitions", () => {
  it("steps through the six stages and stops at both ends", () => {
    expect(stageAfter("Saved", 1)).toBe("Applied");
    expect(stageAfter("Interview", 1)).toBe("Offer");
    expect(stageAfter("Offer", -1)).toBe("Interview");
    expect(stageAfter("Saved", -1)).toBeNull();
    expect(stageAfter("Closed", 1)).toBeNull();
  });

  it("stamps the applied date when a saved role first moves forward", () => {
    const saved = app({ id: 7, stage: "Saved", appliedDate: "" });
    const moved = moveApplication([saved], 7, "Applied", "2026-12-12");
    expect(moved[0].stage).toBe("Applied");
    expect(moved[0].appliedDate).toBe("2026-12-12");
  });

  it("keeps the original applied date on later moves", () => {
    const applied = app({ id: 8, stage: "Applied", appliedDate: "2026-12-01" });
    const moved = moveApplication([applied], 8, "Screening", "2026-12-12");
    expect(moved[0].appliedDate).toBe("2026-12-01");
  });
});

describe("conversion statistics", () => {
  it("counts each funnel step from the records", () => {
    const stages: Stage[] = ["Saved", "Applied", "Applied", "Screening", "Interview", "Offer", "Closed"];
    const stats = conversionStats(stages.map((stage, index) => app({ id: index + 1, stage })));
    expect(stats).toEqual({
      total: 7,
      sent: 6,
      screeningPlus: 3,
      interviewPlus: 2,
      offers: 1,
      active: 6,
    });
  });

  it("handles an empty pipeline without dividing by zero", () => {
    expect(conversionStats([]).total).toBe(0);
    expect(percent(0, 0)).toBe(0);
    expect(percent(1, 4)).toBe(25);
  });
});

describe("due date logic", () => {
  const today = "2026-12-12";
  const soonUntil = "2026-12-15";

  it("classifies overdue, today, soon, later and closed records", () => {
    expect(dueState(app({ nextDate: "2026-12-11" }), today, soonUntil)).toBe("overdue");
    expect(dueState(app({ nextDate: "2026-12-12" }), today, soonUntil)).toBe("today");
    expect(dueState(app({ nextDate: "2026-12-15" }), today, soonUntil)).toBe("soon");
    expect(dueState(app({ nextDate: "2026-12-20" }), today, soonUntil)).toBe("later");
    expect(dueState(app({ nextDate: "2026-12-01", stage: "Closed" }), today, soonUntil)).toBe("none");
    expect(dueState(app({ nextDate: "" }), today, soonUntil)).toBe("none");
  });

  it("groups reminders in date order", () => {
    const groups = reminderGroups(
      [
        app({ id: 1, nextDate: "2026-12-14" }),
        app({ id: 2, nextDate: "2026-12-10" }),
        app({ id: 3, nextDate: "2026-12-12" }),
        app({ id: 4, nextDate: "2026-12-25" }),
      ],
      today,
      soonUntil,
    );
    expect(groups.overdue.map((item) => item.id)).toEqual([2]);
    expect(groups.dueToday.map((item) => item.id)).toEqual([3]);
    expect(groups.dueSoon.map((item) => item.id)).toEqual([1]);
    expect(groups.reminders.map((item) => item.id)).toEqual([2, 3, 1]);
  });
});

describe("source performance and weekly activity", () => {
  it("computes the interview rate per source", () => {
    const rows = sourcePerformance(
      [
        app({ id: 1, source: "Sample referral", stage: "Interview" }),
        app({ id: 2, source: "Sample referral", stage: "Applied" }),
        app({ id: 3, source: "Sample job board", stage: "Saved" }),
      ],
      ["Sample referral", "Sample job board", "Sample company site"],
    );
    expect(rows).toEqual([
      { source: "Sample referral", tracked: 2, interviews: 1, rate: 50 },
      { source: "Sample job board", tracked: 1, interviews: 0, rate: 0 },
    ]);
  });

  it("counts sent and due items for each of the last seven days", () => {
    const today = new Date(2026, 11, 12);
    const week = weeklyActivity(
      [
        app({ id: 1, appliedDate: "2026-12-12", nextDate: "2026-12-12" }),
        app({ id: 2, appliedDate: "2026-12-12", nextDate: "2026-12-06" }),
        app({ id: 3, appliedDate: "2026-11-20", nextDate: "2026-12-12", stage: "Closed" }),
      ],
      today,
    );
    expect(week).toHaveLength(7);
    expect(week[0].date).toBe("2026-12-06");
    expect(week[6].date).toBe("2026-12-12");
    expect(week[6].sentCount).toBe(2);
    expect(week[6].dueCount).toBe(1);
    expect(week[0].dueCount).toBe(1);
  });
});

describe("validation", () => {
  const today = "2026-12-12";

  it("accepts a complete draft", () => {
    const errors = validateApplication(
      {
        company: "Sample Company Test",
        role: "Developer",
        stage: "Applied",
        appliedDate: "2026-12-10",
        nextStep: "Follow up",
        nextDate: "2026-12-17",
      },
      today,
    );
    expect(errors).toEqual({});
  });

  it("flags missing fields, future applied dates and undated next steps", () => {
    const errors = validateApplication(
      {
        company: "",
        role: "",
        stage: "Interview",
        appliedDate: "2026-12-20",
        nextStep: "",
        nextDate: "",
      },
      today,
    );
    expect(Object.keys(errors).sort()).toEqual(["appliedDate", "company", "nextDate", "nextStep", "role"]);
  });

  it("allows a saved role with no applied date and a closed role with no next date", () => {
    expect(
      validateApplication(
        {
          company: "Sample Company Test",
          role: "Developer",
          stage: "Saved",
          appliedDate: "",
          nextStep: "Tailor the cover note",
          nextDate: "2026-12-15",
        },
        today,
      ),
    ).toEqual({});
    expect(
      validateApplication(
        {
          company: "Sample Company Test",
          role: "Developer",
          stage: "Closed",
          appliedDate: "2026-11-01",
          nextStep: "No further action",
          nextDate: "",
        },
        today,
      ),
    ).toEqual({});
  });
});
