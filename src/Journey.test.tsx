import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Journey from "./Journey";

describe("How it works journey section", () => {
  it("renders the heading, audience line and five numbered steps", () => {
    const html = renderToStaticMarkup(<Journey />);
    expect(html).toContain("How it works");
    expect(html).toContain("Who it is for");
    expect(html).toContain("a professional tracking many applications");
    expect(html.match(/<li/g)).toHaveLength(5);
    for (const title of [
      "Add a role",
      "Move it through the pipeline",
      "Start with reminders",
      "Find anything fast",
      "Read the pipeline honestly",
    ]) {
      expect(html).toContain(title);
    }
  });
});
