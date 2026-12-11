import { createFileRoute, Link } from "@tanstack/react-router";
import { pageMeta } from "../lib/meta";
export const Route = createFileRoute("/terms")({
  head: () =>
    pageMeta(
      "Terms of Service",
      "Draft terms for the Academia Hub preview. These require review before public launch.",
    ),
  component: Page,
});
function Page() {
  return (
    <div className="container article-page">
      <span className="eyebrow">Terms of Service</span>
      <h1>A clear foundation for your journey.</h1>
      <p className="page-intro">
        Draft terms for the Academia Hub preview. These require review before public launch.
      </p>
      <p>
        Demonstration opportunities are illustrative and are not verified offers. Educational
        guidance does not guarantee funding, admission, or eligibility.
      </p>
      <h2>Using opportunity information</h2>
      <p>
        Confirm deadlines and requirements with the official provider. Academia Hub does not submit
        applications on your behalf. Final terms will cover account responsibilities, permitted use,
        content accuracy, and applicable law.
      </p>
      <Link to="/resources" className="button primary">
        Explore resources →
      </Link>
    </div>
  );
}
