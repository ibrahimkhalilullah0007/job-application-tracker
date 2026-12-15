import { useEffect, useMemo, useState } from "react";
import {
  PRIORITIES,
  SOURCES,
  STAGES,
  WORK_TYPES,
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
  type Priority,
  type Stage,
  type WorkType,
} from "./lib/logic";
import Journey from "./Journey";
import { databaseMode, databaseModeLabel } from "./lib/supabase";

type ViewMode = "board" | "list";

const STORAGE_KEY = "jobApplicationTrackerV2";

function sample(
  id: number,
  company: string,
  role: string,
  stage: Stage,
  applied: number | null,
  nextStep: string,
  next: number | null,
  location: string,
  workType: WorkType,
  source: string,
  salary: string,
  priority: Priority,
  note: string,
): Application {
  return {
    id,
    company,
    role,
    stage,
    appliedDate: applied === null ? "" : dateOffset(applied),
    nextStep,
    nextDate: next === null ? "" : dateOffset(next),
    location,
    workType,
    source,
    salary,
    priority,
    note,
  };
}

const SAMPLE_APPLICATIONS: Application[] = [
  sample(
    1,
    "Sample Company Alpha",
    "Full Stack Developer",
    "Interview",
    -18,
    "Prepare the project walkthrough",
    2,
    "Remote worldwide",
    "Remote",
    SOURCES[1],
    "$3,000 to $4,000 a month",
    "High",
    "Sample record. Lead with React, Node.js and clear project proof.",
  ),
  sample(
    2,
    "Sample Company Beta",
    "Frontend Developer",
    "Screening",
    -12,
    "Reply to the recruiter questions",
    0,
    "Remote",
    "Remote",
    SOURCES[0],
    "$2,200 to $2,800 a month",
    "High",
    "Sample record. Highlight responsive design and TypeScript.",
  ),
  sample(
    3,
    "Sample Company Gamma",
    "Software Engineer",
    "Applied",
    -6,
    "Wait for the first reply",
    5,
    "Dhaka",
    "Hybrid",
    SOURCES[2],
    "Tk 90,000 to Tk 120,000 a month",
    "Medium",
    "Sample record. Follow up politely if the week passes quietly.",
  ),
  sample(
    4,
    "Sample Company Delta",
    "React Developer",
    "Applied",
    -2,
    "Check the application status",
    6,
    "Remote",
    "Remote",
    SOURCES[0],
    "$2,500 a month",
    "Medium",
    "Sample record. Portfolio links are ready to share on request.",
  ),
  sample(
    5,
    "Sample Company Epsilon",
    "Node.js Developer",
    "Saved",
    null,
    "Tailor the cover note",
    3,
    "Remote",
    "Remote",
    SOURCES[4],
    "$2,800 to $3,400 a month",
    "High",
    "Sample record. Match the note to the API work in the posting.",
  ),
  sample(
    6,
    "Sample Company Zeta",
    "Web Developer",
    "Saved",
    null,
    "Review the role requirements",
    4,
    "Cumilla",
    "On site",
    SOURCES[0],
    "Tk 60,000 to Tk 80,000 a month",
    "Low",
    "Sample record. Confirm the commute and salary range first.",
  ),
  sample(
    7,
    "Sample Company Eta",
    "Full Stack Engineer",
    "Offer",
    -32,
    "Review the written offer",
    2,
    "Remote worldwide",
    "Remote",
    SOURCES[1],
    "$3,800 a month",
    "High",
    "Sample record. Compare pay, hours, leave and growth in writing.",
  ),
  sample(
    8,
    "Sample Company Theta",
    "JavaScript Developer",
    "Closed",
    -40,
    "No further action",
    null,
    "Remote",
    "Remote",
    SOURCES[0],
    "$2,000 a month",
    "Low",
    "Sample record. Closed with thanks and a short learning note.",
  ),
  sample(
    9,
    "Sample Company Iota",
    "Product Engineer",
    "Interview",
    -21,
    "Practise system design basics",
    4,
    "Remote",
    "Remote",
    SOURCES[2],
    "$3,500 to $4,500 a month",
    "High",
    "Sample record. Prepare one story about shipping under a deadline.",
  ),
  sample(
    10,
    "Sample Company Kappa",
    "Software Developer",
    "Screening",
    -9,
    "Send the portfolio links",
    1,
    "Chattogram",
    "Hybrid",
    SOURCES[0],
    "Tk 80,000 to Tk 100,000 a month",
    "Medium",
    "Sample record. Send live demos first, then the code links.",
  ),
  sample(
    11,
    "Sample Company Lambda",
    "TypeScript Developer",
    "Applied",
    -1,
    "Watch for a screening invite",
    7,
    "Remote",
    "Remote",
    SOURCES[3],
    "$3,200 a month",
    "High",
    "Sample record. The recruiter asked for two recent project links.",
  ),
  sample(
    12,
    "Sample Company Mu",
    "Backend Developer",
    "Applied",
    -4,
    "Send a polite follow up",
    -1,
    "Remote",
    "Remote",
    SOURCES[2],
    "$2,900 to $3,600 a month",
    "Medium",
    "Sample record. The follow up is now overdue, so send it today.",
  ),
  sample(
    13,
    "Sample Company Nu",
    "UI Engineer",
    "Saved",
    null,
    "Study the product screens",
    2,
    "Remote",
    "Remote",
    SOURCES[4],
    "$2,400 a month",
    "Medium",
    "Sample record. Note three design details worth praising in the cover note.",
  ),
  sample(
    14,
    "Sample Company Xi",
    "Software Engineer",
    "Interview",
    -15,
    "Confirm the panel interview time",
    1,
    "Dhaka",
    "Hybrid",
    SOURCES[1],
    "Tk 110,000 to Tk 140,000 a month",
    "High",
    "Sample record. Bring questions about the team and the roadmap.",
  ),
  sample(
    15,
    "Sample Company Omicron",
    "Web Application Developer",
    "Screening",
    -8,
    "Complete the short skills check",
    3,
    "Remote",
    "Remote",
    SOURCES[3],
    "$2,600 a month",
    "Medium",
    "Sample record. Keep answers honest and tied to real project work.",
  ),
  sample(
    16,
    "Sample Company Pi",
    "Frontend Engineer",
    "Closed",
    -28,
    "No further action",
    null,
    "Remote",
    "Remote",
    SOURCES[0],
    "$2,100 a month",
    "Low",
    "Sample record. The role closed before screening began.",
  ),
  sample(
    17,
    "Sample Company Rho",
    "Full Stack Developer",
    "Applied",
    0,
    "Wait for the first reply",
    8,
    "Remote worldwide",
    "Remote",
    SOURCES[2],
    "$3,400 a month",
    "High",
    "Sample record. Applied today with a tailored cover note.",
  ),
  sample(
    18,
    "Sample Company Sigma",
    "React and Node Developer",
    "Saved",
    null,
    "Check the salary fit",
    5,
    "Remote",
    "Remote",
    SOURCES[0],
    "$3,000 a month",
    "Medium",
    "Sample record. Strong stack match, so apply this week.",
  ),
];

function loadApplications(): Application[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_APPLICATIONS;
    const parsed = JSON.parse(raw) as Application[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SAMPLE_APPLICATIONS;
  } catch {
    return SAMPLE_APPLICATIONS;
  }
}

function formatDate(value: string): string {
  if (!value) return "Not set";
  const date = new Date(value + "T00:00:00");
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function stageClass(stage: Stage): string {
  return stage.toLowerCase();
}

const emptyForm = {
  company: "",
  role: "",
  stage: "Saved" as Stage,
  appliedDate: "",
  nextStep: "",
  nextDate: dateOffset(7),
  location: "Remote",
  workType: "Remote" as WorkType,
  source: SOURCES[0],
  salary: "",
  priority: "Medium" as Priority,
  note: "",
};

export default function App() {
  const [applications, setApplications] = useState<Application[]>(loadApplications);
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<"All stages" | Stage>("All stages");
  const [sourceFilter, setSourceFilter] = useState("All sources");
  const [workFilter, setWorkFilter] = useState<"All work types" | WorkType>("All work types");
  const [sort, setSort] = useState<"next" | "recent" | "company" | "priority">("next");
  const [view, setView] = useState<ViewMode>("board");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [dragId, setDragId] = useState<number | null>(null);
  const [dragOverStage, setDragOverStage] = useState<Stage | null>(null);
  const [lastDeleted, setLastDeleted] = useState<{ item: Application; index: number } | null>(null);

  const today = dateOffset(0);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(
      () => {
        setNotice("");
        setLastDeleted(null);
      },
      lastDeleted ? 9000 : 3200,
    );
    return () => window.clearTimeout(timer);
  }, [notice, lastDeleted]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && formOpen) {
        setFormOpen(false);
        return;
      }
      if (event.key !== "/" || formOpen) return;
      const target = event.target as HTMLElement | null;
      const typing = target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if (typing) return;
      event.preventDefault();
      document.getElementById("applicationSearch")?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [formOpen]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = applications.filter((item) => {
      const matchesQuery =
        !term ||
        [item.company, item.role, item.location, item.nextStep, item.source, item.salary]
          .join(" ")
          .toLowerCase()
          .includes(term);
      const matchesStage = stageFilter === "All stages" || item.stage === stageFilter;
      const matchesSource = sourceFilter === "All sources" || item.source === sourceFilter;
      const matchesWork = workFilter === "All work types" || item.workType === workFilter;
      return matchesQuery && matchesStage && matchesSource && matchesWork;
    });
    const sorted = [...filtered];
    const priorityRank = (value: Priority) => PRIORITIES.indexOf(value);
    if (sort === "company") sorted.sort((a, b) => a.company.localeCompare(b.company));
    if (sort === "recent") sorted.sort((a, b) => (b.appliedDate || "").localeCompare(a.appliedDate || ""));
    if (sort === "priority") sorted.sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority));
    if (sort === "next") {
      sorted.sort((a, b) => {
        if (!a.nextDate && !b.nextDate) return 0;
        if (!a.nextDate) return 1;
        if (!b.nextDate) return -1;
        return a.nextDate.localeCompare(b.nextDate);
      });
    }
    return sorted;
  }, [applications, query, stageFilter, sourceFilter, workFilter, sort]);

  const stats = conversionStats(applications);
  const { total, sent, screeningPlus, interviewPlus, offers, active } = stats;
  const { overdue, dueToday, dueSoon, reminders } = reminderGroups(applications, today, dateOffset(3));

  const funnel = [
    { label: "Tracked roles", count: total },
    { label: "Applications sent", count: sent },
    { label: "Reached screening", count: screeningPlus },
    { label: "Reached interview", count: interviewPlus },
    { label: "Offers", count: offers },
  ];

  const sourceRows = sourcePerformance(applications);

  const weekDays = weeklyActivity(applications);
  const weekMax = Math.max(1, ...weekDays.map((day) => Math.max(day.sentCount, day.dueCount)));
  const sentThisWeek = weekDays.reduce((sum, day) => sum + day.sentCount, 0);
  const dueThisWeek = weekDays.reduce((sum, day) => sum + day.dueCount, 0);

  function moveToStage(item: Application, stage: Stage) {
    if (item.stage === stage) return;
    setLastDeleted(null);
    setApplications((current) => moveApplication(current, item.id, stage, today));
    setNotice(item.company + " moved to " + stage + ".");
  }

  function stepStage(item: Application, direction: 1 | -1) {
    const next = stageAfter(item.stage, direction);
    if (next) moveToStage(item, next);
  }

  function openAdd() {
    setEditingId(null);
    setForm({ ...emptyForm, nextDate: dateOffset(7) });
    setErrors({});
    setFormOpen(true);
  }

  function openEdit(item: Application) {
    setEditingId(item.id);
    setForm({
      company: item.company,
      role: item.role,
      stage: item.stage,
      appliedDate: item.appliedDate,
      nextStep: item.nextStep,
      nextDate: item.nextDate,
      location: item.location,
      workType: item.workType,
      source: item.source,
      salary: item.salary,
      priority: item.priority,
      note: item.note,
    });
    setErrors({});
    setFormOpen(true);
  }

  function saveApplication(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateApplication(form, today);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const cleaned = {
      ...form,
      company: form.company.trim(),
      role: form.role.trim(),
      nextStep: form.nextStep.trim(),
      location: form.location.trim() || "Remote",
      salary: form.salary.trim(),
      note: form.note.trim(),
    };
    if (editingId === null) {
      const nextId = applications.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      setApplications((current) => [{ id: nextId, ...cleaned }, ...current]);
      setNotice("Application added for " + cleaned.company + ".");
    } else {
      setApplications((current) => current.map((item) => (item.id === editingId ? { ...item, ...cleaned } : item)));
      setNotice("Application updated for " + cleaned.company + ".");
    }
    setFormOpen(false);
  }

  function deleteApplication(item: Application) {
    const index = applications.findIndex((entry) => entry.id === item.id);
    setLastDeleted({ item, index: Math.max(0, index) });
    setApplications((current) => current.filter((entry) => entry.id !== item.id));
    if (selectedId === item.id) setSelectedId(null);
    setNotice("Application deleted for " + item.company + ".");
  }

  function undoDelete() {
    if (!lastDeleted) return;
    setApplications((current) => {
      const next = [...current];
      next.splice(Math.min(lastDeleted.index, next.length), 0, lastDeleted.item);
      return next;
    });
    setNotice("Application restored for " + lastDeleted.item.company + ".");
    setLastDeleted(null);
  }

  function clearFilters() {
    setQuery("");
    setStageFilter("All stages");
    setSourceFilter("All sources");
    setWorkFilter("All work types");
  }

  function resetSample() {
    setApplications(SAMPLE_APPLICATIONS);
    clearFilters();
    setSelectedId(null);
    setNotice("Sample applications restored.");
  }

  const selected = applications.find((item) => item.id === selectedId) ?? null;
  const filtersActive =
    query !== "" || stageFilter !== "All stages" || sourceFilter !== "All sources" || workFilter !== "All work types";

  function dueBadge(item: Application) {
    const state = dueState(item, today, dateOffset(3));
    if (state === "overdue") return <span className="dueBadge overdue">Overdue</span>;
    if (state === "today") return <span className="dueBadge today">Due today</span>;
    if (state === "soon") return <span className="dueBadge soon">Due soon</span>;
    return null;
  }

  function renderCard(item: Application, compact: boolean) {
    const isOverdue = item.nextDate !== "" && item.nextDate < today && item.stage !== "Closed";
    return (
      <article
        key={item.id}
        draggable
        onDragStart={() => setDragId(item.id)}
        onDragEnd={() => {
          setDragId(null);
          setDragOverStage(null);
        }}
        className={"appCard" + (selectedId === item.id ? " selected" : "") + (isOverdue ? " overdueCard" : "")}
      >
        <div className="cardTop">
          <span className={"stagePill " + stageClass(item.stage)}>{item.stage}</span>
          <span className={"priorityTag " + item.priority.toLowerCase()}>{item.priority} priority</span>
        </div>
        <button className="cardTitle" onClick={() => setSelectedId(item.id)}>
          <strong>{item.role}</strong>
          <span>{item.company}</span>
        </button>
        <dl className="facts">
          <div>
            <dt>Applied</dt>
            <dd>{item.appliedDate ? formatDate(item.appliedDate) : "Not applied yet"}</dd>
          </div>
          <div>
            <dt>Place</dt>
            <dd>
              {item.location}, {item.workType}
            </dd>
          </div>
          {!compact && (
            <div>
              <dt>Source</dt>
              <dd>{item.source}</dd>
            </div>
          )}
          {item.salary && (
            <div>
              <dt>Salary</dt>
              <dd>{item.salary}</dd>
            </div>
          )}
          <div>
            <dt>Next step</dt>
            <dd className={isOverdue ? "overdueText" : ""}>
              {item.nextStep}
              {item.nextDate ? ", by " + formatDate(item.nextDate) : ""} {dueBadge(item)}
            </dd>
          </div>
        </dl>
        <div className="progressDots" aria-label={"Stage progress for " + item.company}>
          {STAGES.slice(0, 5).map((stage, index) => (
            <span
              key={stage}
              className={index <= STAGES.indexOf(item.stage) && item.stage !== "Closed" ? "dot filled" : "dot"}
            />
          ))}
        </div>
        <div className="cardActions">
          <button onClick={() => setSelectedId(item.id)}>Detail</button>
          <button onClick={() => stepStage(item, -1)} disabled={item.stage === "Saved"}>
            Move back
          </button>
          <button onClick={() => stepStage(item, 1)} disabled={item.stage === "Closed"}>
            Move forward
          </button>
          <button onClick={() => openEdit(item)}>Edit</button>
          <button className="danger" onClick={() => deleteApplication(item)}>
            Delete
          </button>
        </div>
      </article>
    );
  }

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <span className="brandMark">J</span>
          <span>
            <strong>Job Application Tracker</strong>
            <small>Portfolio project by Ibrahim Khalil Ullah</small>
          </span>
        </div>
        <div className="topActions">
          <button className="ghostButton" onClick={resetSample}>
            Restore sample data
          </button>
          <button className="primaryButton" onClick={openAdd}>
            Add application
          </button>
        </div>
      </header>

      {notice && (
        <div className="notice" role="status">
          <span>{notice}</span>
          {lastDeleted && (
            <button className="noticeUndo" onClick={undoDelete}>
              Undo delete
            </button>
          )}
          <button
            className="noticeClose"
            aria-label="Dismiss message"
            onClick={() => {
              setNotice("");
              setLastDeleted(null);
            }}
          >
            ×
          </button>
        </div>
      )}

      <main>
        <section className="hero">
          <div>
            <p className="eyebrow">Sample job search pipeline</p>
            <h1>Every application, every next step, in one calm view.</h1>
            <p className="heroText">
              Drag cards across six stages, watch conversion from saved role to offer, and keep every follow up dated.
              All companies on this page are sample companies, and every number below is computed live from the records
              you see.
            </p>
            <p className="sampleNote">
              Sample data only. Nothing here is a real application. {databaseModeLabel(databaseMode)}.
            </p>
          </div>
          <div className="focusCard">
            <span>Needs attention now</span>
            <strong>{overdue.length + dueToday.length}</strong>
            <p>
              {overdue.length} overdue and {dueToday.length} due today, with {dueSoon.length} more due within three
              days.
            </p>
            <button
              className="lightButton"
              onClick={() => {
                setSort("next");
                setView("list");
                clearFilters();
              }}
            >
              See the most urgent first
            </button>
          </div>
        </section>

        <Journey />

        <section className="stats" aria-label="Application statistics">
          <article>
            <strong>{total}</strong>
            <span>Total tracked</span>
            <small>{active} still active</small>
          </article>
          <article>
            <strong>{sent}</strong>
            <span>Applications sent</span>
            <small>{percent(sent, total)} percent of tracked roles</small>
          </article>
          <article>
            <strong>{screeningPlus}</strong>
            <span>Reached screening</span>
            <small>{percent(screeningPlus, sent)} percent of applications sent</small>
          </article>
          <article>
            <strong>{interviewPlus}</strong>
            <span>Reached interview</span>
            <small>{percent(interviewPlus, sent)} percent of applications sent</small>
          </article>
          <article className="offerStat">
            <strong>{offers}</strong>
            <span>Offers</span>
            <small>{percent(offers, interviewPlus)} percent of interview stage roles</small>
          </article>
        </section>

        <section className="toolbar" aria-label="Application filters">
          <label className="searchBox">
            <span>Search applications</span>
            <input
              id="applicationSearch"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company, role, place, salary or next step"
            />
            <small className="searchHint">
              Press <kbd>/</kbd> anywhere to jump to search.
            </small>
          </label>
          <label>
            <span>Stage</span>
            <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value as "All stages" | Stage)}>
              <option>All stages</option>
              {STAGES.map((stage) => (
                <option key={stage}>{stage}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Source</span>
            <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
              <option>All sources</option>
              {SOURCES.map((source) => (
                <option key={source}>{source}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Work type</span>
            <select value={workFilter} onChange={(e) => setWorkFilter(e.target.value as "All work types" | WorkType)}>
              <option>All work types</option>
              {WORK_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="next">Next step date</option>
              <option value="recent">Recently applied</option>
              <option value="company">Company name</option>
              <option value="priority">Priority</option>
            </select>
          </label>
        </section>

        {filtersActive && (
          <div className="filterChips" aria-label="Active filters">
            <span className="filterChipsLabel">Active filters</span>
            {query !== "" && (
              <button className="filterChip" onClick={() => setQuery("")} aria-label="Clear search filter">
                Search: {query} <span aria-hidden="true">×</span>
              </button>
            )}
            {stageFilter !== "All stages" && (
              <button
                className="filterChip"
                onClick={() => setStageFilter("All stages")}
                aria-label="Clear stage filter"
              >
                Stage: {stageFilter} <span aria-hidden="true">×</span>
              </button>
            )}
            {sourceFilter !== "All sources" && (
              <button
                className="filterChip"
                onClick={() => setSourceFilter("All sources")}
                aria-label="Clear source filter"
              >
                Source: {sourceFilter} <span aria-hidden="true">×</span>
              </button>
            )}
            {workFilter !== "All work types" && (
              <button
                className="filterChip"
                onClick={() => setWorkFilter("All work types")}
                aria-label="Clear work type filter"
              >
                Work type: {workFilter} <span aria-hidden="true">×</span>
              </button>
            )}
            <button className="filterChip clearAll" onClick={clearFilters}>
              Clear all
            </button>
          </div>
        )}

        <div className="resultRow">
          <p>
            Showing {visible.length} of {total} applications. Changes are saved in this browser. Drag a card to a new
            stage, or use the move buttons.
          </p>
          <div className="viewToggle" role="group" aria-label="Choose view">
            <button
              className={view === "board" ? "toggleActive" : ""}
              aria-pressed={view === "board"}
              onClick={() => setView("board")}
            >
              Board view
            </button>
            <button
              className={view === "list" ? "toggleActive" : ""}
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
            >
              List view
            </button>
            {filtersActive && (
              <button className="ghostButton" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="emptyState">
            <div className="emptyMark">0</div>
            <h2>No applications match those filters</h2>
            <p>Clear the search and filters, or add a new application to start a fresh pipeline.</p>
            <div className="buttonRow center">
              <button className="primaryButton" onClick={clearFilters}>
                Clear filters
              </button>
              <button className="ghostButton" onClick={openAdd}>
                Add application
              </button>
            </div>
          </div>
        ) : view === "board" ? (
          <section className="board" aria-label="Pipeline board">
            {STAGES.map((stage) => {
              const column = visible.filter((item) => item.stage === stage);
              const allCount = applications.filter((item) => item.stage === stage).length;
              return (
                <div
                  key={stage}
                  className={"boardColumn" + (dragOverStage === stage ? " dragOver" : "")}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragOverStage(stage);
                  }}
                  onDragLeave={() => setDragOverStage(null)}
                  onDrop={(event) => {
                    event.preventDefault();
                    const dragged = applications.find((item) => item.id === dragId);
                    if (dragged) moveToStage(dragged, stage);
                    setDragId(null);
                    setDragOverStage(null);
                  }}
                >
                  <div className="columnHead">
                    <span className={"stagePill " + stageClass(stage)}>{stage}</span>
                    <strong>{allCount}</strong>
                  </div>
                  <span className="stageBar">
                    <span style={{ width: Math.max(4, percent(allCount, total)) + "%" }} />
                  </span>
                  <div className="columnCards">
                    {column.length === 0 ? (
                      <p className="columnEmpty">No cards here. Drop a card to move it.</p>
                    ) : (
                      column.map((item) => renderCard(item, true))
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        ) : (
          <div className="contentGrid">
            <section className="cards" aria-label="Applications">
              {visible.map((item) => renderCard(item, false))}
            </section>
            <aside className="detailPanel" aria-label="Selected application detail">
              {selected ? (
                <>
                  <p className="eyebrow">Selected application</p>
                  <h2>{selected.role}</h2>
                  <p className="companyName">{selected.company}</p>
                  <span className={"stagePill " + stageClass(selected.stage)}>{selected.stage}</span>{" "}
                  {dueBadge(selected)}
                  <dl className="detailFacts">
                    <div>
                      <dt>Applied date</dt>
                      <dd>{selected.appliedDate ? formatDate(selected.appliedDate) : "Not applied yet"}</dd>
                    </div>
                    <div>
                      <dt>Next step</dt>
                      <dd>{selected.nextStep}</dd>
                    </div>
                    <div>
                      <dt>Next step date</dt>
                      <dd>{formatDate(selected.nextDate)}</dd>
                    </div>
                    <div>
                      <dt>Location</dt>
                      <dd>
                        {selected.location}, {selected.workType}
                      </dd>
                    </div>
                    <div>
                      <dt>Source</dt>
                      <dd>{selected.source}</dd>
                    </div>
                    <div>
                      <dt>Salary</dt>
                      <dd>{selected.salary || "Not stated"}</dd>
                    </div>
                    <div>
                      <dt>Priority</dt>
                      <dd>{selected.priority}</dd>
                    </div>
                  </dl>
                  <h3>Notes</h3>
                  <p className="noteText">
                    {selected.note || "No notes yet. Edit this application to add preparation points."}
                  </p>
                  <div className="buttonRow">
                    <button className="primaryButton" onClick={() => openEdit(selected)}>
                      Edit application
                    </button>
                    <button className="ghostButton" onClick={() => setSelectedId(null)}>
                      Close detail
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="eyebrow">How to use this tracker</p>
                  <h2>Pick a card to see the full record.</h2>
                  <ol className="steps">
                    <li>Save a role before you apply, so good postings never get lost.</li>
                    <li>Move the stage as replies arrive and date every next step.</li>
                    <li>Watch the conversion counts to learn which sources work best.</li>
                    <li>Close roles with a short note, then carry the lesson forward.</li>
                  </ol>
                  <p className="muted">Sample companies are used throughout this portfolio build.</p>
                </>
              )}
            </aside>
          </div>
        )}

        {view === "board" && selected && (
          <section className="selectedStrip" aria-label="Selected application summary">
            <div>
              <strong>
                {selected.role} at {selected.company}
              </strong>
              <p>
                {selected.stage}. Next step: {selected.nextStep}
                {selected.nextDate ? ", by " + formatDate(selected.nextDate) : ""}. {selected.note}
              </p>
            </div>
            <div className="buttonRow">
              <button className="primaryButton" onClick={() => openEdit(selected)}>
                Edit application
              </button>
              <button className="ghostButton" onClick={() => setSelectedId(null)}>
                Close
              </button>
            </div>
          </section>
        )}
        <section className="insightGrid" aria-label="Conversion and weekly activity">
          <article className="panelCard">
            <div className="panelHead">
              <h2>Conversion funnel</h2>
              <p>Computed from the current records.</p>
            </div>
            <div className="funnel">
              {funnel.map((row, index) => (
                <div className={"funnelRow" + (index === funnel.length - 1 ? " milestone" : "")} key={row.label}>
                  <span className="funnelLabel">{row.label}</span>
                  <span className="funnelTrack">
                    <span className="funnelBar" style={{ width: Math.max(4, percent(row.count, total)) + "%" }} />
                  </span>
                  <strong>
                    {row.count} ({percent(row.count, total)} percent)
                  </strong>
                </div>
              ))}
            </div>
            <h3 className="subHead">Interview rate by source</h3>
            <div className="sourceTable" role="table" aria-label="Interview rate by source">
              {sourceRows.map((row) => (
                <div className="sourceRow" role="row" key={row.source}>
                  <span>{row.source}</span>
                  <span>
                    {row.interviews} of {row.tracked} tracked
                  </span>
                  <strong>{row.rate} percent</strong>
                </div>
              ))}
            </div>
          </article>

          <article className="panelCard">
            <div className="panelHead">
              <h2>Weekly activity</h2>
              <p>
                {sentThisWeek} applications sent and {dueThisWeek} next steps dated in the last seven days.
              </p>
            </div>
            <div className="weekChart" aria-label="Applications sent and next steps due per day">
              {weekDays.map((day) => (
                <div className="weekDay" key={day.date}>
                  <div className="weekBars">
                    <span
                      className="weekBar sentBar"
                      style={{ height: Math.max(6, (day.sentCount / weekMax) * 100) + "%" }}
                      title={day.sentCount + " sent"}
                    />
                    <span
                      className="weekBar dueBar"
                      style={{ height: Math.max(6, (day.dueCount / weekMax) * 100) + "%" }}
                      title={day.dueCount + " due"}
                    />
                  </div>
                  <strong>
                    {day.sentCount} / {day.dueCount}
                  </strong>
                  <span>{day.label}</span>
                </div>
              ))}
            </div>
            <p className="legend">
              <span className="legendDot sentDot" /> Applications sent
              <span className="legendDot dueDot" /> Next steps due
            </p>
            <h3 className="subHead">Reminders</h3>
            {reminders.length === 0 ? (
              <p className="mutedDark">Nothing is overdue or due within three days. Enjoy the calm.</p>
            ) : (
              <ul className="reminderList">
                {reminders.slice(0, 6).map((item) => (
                  <li key={item.id} className={item.nextDate < today ? "reminderOverdue" : ""}>
                    <button onClick={() => setSelectedId(item.id)}>
                      <strong>{item.company}</strong>
                      <span>
                        {item.nextStep}, by {formatDate(item.nextDate)}
                      </span>
                    </button>
                    {dueBadge(item)}
                  </li>
                ))}
              </ul>
            )}
          </article>
        </section>
      </main>

      {formOpen && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-label={editingId === null ? "Add application" : "Edit application"}
        >
          <div className="formPanel">
            <div className="formHead">
              <div>
                <p className="eyebrow">{editingId === null ? "New application" : "Edit application"}</p>
                <h2>{editingId === null ? "Add an application" : "Update this application"}</h2>
              </div>
              <button className="ghostButton" onClick={() => setFormOpen(false)}>
                Close
              </button>
            </div>
            <p className="formHelper">
              Company, role and next step are always required. Dates depend on the stage you choose. Press Escape to
              close without saving.
            </p>
            <form onSubmit={saveApplication} noValidate>
              <div className="formGrid">
                <label>
                  <span>Company</span>
                  <input
                    autoFocus
                    aria-invalid={Boolean(errors.company)}
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder="Company name"
                  />
                  {errors.company && <small className="error">{errors.company}</small>}
                </label>
                <label>
                  <span>Role</span>
                  <input
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="Role title"
                  />
                  {errors.role && <small className="error">{errors.role}</small>}
                </label>
                <label>
                  <span>Stage</span>
                  <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as Stage })}>
                    {STAGES.map((stage) => (
                      <option key={stage}>{stage}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Priority</span>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
                  >
                    {PRIORITIES.map((priority) => (
                      <option key={priority}>{priority}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Applied date</span>
                  <input
                    type="date"
                    value={form.appliedDate}
                    onChange={(e) => setForm({ ...form, appliedDate: e.target.value })}
                  />
                  {errors.appliedDate && <small className="error">{errors.appliedDate}</small>}
                </label>
                <label>
                  <span>Next step date</span>
                  <input
                    type="date"
                    value={form.nextDate}
                    onChange={(e) => setForm({ ...form, nextDate: e.target.value })}
                  />
                  {errors.nextDate && <small className="error">{errors.nextDate}</small>}
                </label>
                <label>
                  <span>Location</span>
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Remote"
                  />
                </label>
                <label>
                  <span>Work type</span>
                  <select
                    value={form.workType}
                    onChange={(e) => setForm({ ...form, workType: e.target.value as WorkType })}
                  >
                    {WORK_TYPES.map((type) => (
                      <option key={type}>{type}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Source</span>
                  <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                    {SOURCES.map((source) => (
                      <option key={source}>{source}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Salary range</span>
                  <input
                    value={form.salary}
                    onChange={(e) => setForm({ ...form, salary: e.target.value })}
                    placeholder="For example $3,000 a month"
                  />
                </label>
              </div>
              <label>
                <span>Next step</span>
                <input
                  value={form.nextStep}
                  onChange={(e) => setForm({ ...form, nextStep: e.target.value })}
                  placeholder="What happens next, and who owns it"
                />
                {errors.nextStep && <small className="error">{errors.nextStep}</small>}
              </label>
              <label>
                <span>Notes</span>
                <textarea
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  rows={4}
                  placeholder="Preparation points, contact names or lessons learned"
                />
              </label>
              <div className="buttonRow">
                <button className="primaryButton" type="submit">
                  {editingId === null ? "Add application" : "Save changes"}
                </button>
                <button className="ghostButton" type="button" onClick={() => setFormOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="footer">
        <strong>Job Application Tracker</strong>
        <span>
          Built by Ibrahim Khalil Ullah as a portfolio project in December 2026. All companies and records are sample
          data.
        </span>
      </footer>
    </div>
  );
}
