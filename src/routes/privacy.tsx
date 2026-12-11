import { createFileRoute, Link } from "@tanstack/react-router";
import { pageMeta } from "../lib/meta";
import { CONTACT_EMAIL } from "../lib/contact";
export const Route = createFileRoute("/privacy")({
  head: () =>
    pageMeta(
      "Privacy Policy",
      "This is a draft privacy notice for the Academia Hub preview. It must be reviewed and approved before public launch.",
    ),
  component: Page,
});
function Page() {
  return (
    <div className="container article-page">
      <span className="eyebrow">Privacy Policy</span>
      <h1>Your information. Handled with care.</h1>
      <p className="page-intro">
        This is a draft privacy notice for the Academia Hub preview. It must be reviewed and
        approved before public launch.
      </p>
      <p>
        The preview does not collect account, application, contact, or newsletter information. We do
        not use advertising trackers in this preview.
      </p>
      <h2>Before launch</h2>
      <p>
        The final notice must identify the data controller, contact address, purposes and legal
        basis, storage and retention, international transfers, your rights, and the services used to
        process information.
      </p>
      <p>
        Questions about this draft or about your information can already be sent to{" "}
        <a className="text-link" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
        .
      </p>
      <Link to="/resources" className="button primary">
        Explore resources →
      </Link>
    </div>
  );
}
