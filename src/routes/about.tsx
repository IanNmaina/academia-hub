import { createFileRoute, Link } from "@tanstack/react-router";
import { pageMeta } from "../lib/meta";
export const Route = createFileRoute("/about")({
  head: () =>
    pageMeta(
      "About Academia Hub",
      "Academia Hub is an education funding platform for students across Kenya, Africa, and the world. Our mission is to make scholarships, grants, fellowships, and bursaries easier to discover.",
    ),
  component: Page,
});
function Page() {
  return (
    <div className="container article-page">
      <span className="eyebrow">About Academia Hub</span>
      <h1>Opening doors. Expanding possibilities.</h1>
      <p className="page-intro">
        Academia Hub is an education funding platform for students across Kenya, Africa, and the
        world. Our mission is to make scholarships, grants, fellowships, and bursaries easier to
        discover.
      </p>
      <p>
        We believe ambition deserves access. Our platform is being developed to bring opportunity
        discovery, saved scholarships, deadline tracking, and practical
        application guidance into one place.
      </p>
      <h2>Our promise</h2>
      <p>
        Clear information, a student-first experience, and honest guidance. Sample listings are
        always marked. Recommendations are suggestions, never guarantees of eligibility or funding.
      </p>
      <Link to="/resources" className="button primary">
        Explore resources →
      </Link>
    </div>
  );
}
