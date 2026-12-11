import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { resources } from "../lib/resources";
import { pageMeta } from "../lib/meta";
export const Route = createFileRoute("/resources/")({
  head: () =>
    pageMeta(
      "Resources & Guides",
      "Practical guidance for scholarship applications, personal statements and interviews.",
    ),
  component: Page,
});
function Page() {
  return (
    <div className="container page-content">
      <span className="eyebrow">A LITTLE GUIDANCE GOES A LONG WAY</span>
      <h1>Prepare for your next big yes.</h1>
      <p className="page-intro">
        Practical guides to help you apply thoughtfully, confidently, and on time.
      </p>
      <div className="resource-grid">
        {resources.map((x) => (
          <Link to="/resources/$slug" params={{ slug: x.slug }} className="guide-card" key={x.slug}>
            <BookOpen size={30} />
            <span className="eyebrow">{x.category}</span>
            <h2>{x.title}</h2>
            <p>{x.intro}</p>
            <span className="text-link">
              Read the guide <ArrowUpRight size={16} />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
