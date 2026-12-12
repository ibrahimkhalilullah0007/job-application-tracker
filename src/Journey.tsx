const steps = [
  {
    title: "Add a role",
    body: "Record the company, role, stage, priority, salary range, location, work type and source, plus a next step with its date.",
  },
  {
    title: "Move it through the pipeline",
    body: "Drag cards across Saved, Applied, Screening, Interview, Offer and Closed, or use the move buttons on each card.",
  },
  {
    title: "Start with reminders",
    body: "Overdue steps, steps due today and steps due within three days surface first, so follow up work never slips.",
  },
  {
    title: "Find anything fast",
    body: "Search company, role, place, salary or next step, then filter by stage, source or work type and sort by date, recency, company or priority.",
  },
  {
    title: "Read the pipeline honestly",
    body: "The conversion funnel, interview rate by source and weekly activity are computed live from your records. Companies shown here are sample companies, and your records save in this browser.",
  },
];

export default function Journey() {
  return (
    <section className="journey" aria-labelledby="howItWorksTitle">
      <div className="journeyHead">
        <p className="eyebrow">Customer journey</p>
        <h2 id="howItWorksTitle">How it works</h2>
        <p className="journeyWho">
          <strong>Who it is for:</strong> a professional tracking many applications at once, who wants every next step
          dated and visible.
        </p>
      </div>
      <ol className="journeySteps">
        {steps.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
