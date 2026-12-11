import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { pageMeta } from "../lib/meta";
import { CONTACT_EMAIL } from "../lib/contact";
export const Route = createFileRoute("/contact")({
  head: () =>
    pageMeta(
      "Contact",
      `Have a question about Academia Hub, a funding opportunity, or a potential partnership? Write to ${CONTACT_EMAIL}.`,
    ),
  component: Page,
});
function Page() {
  return (
    <div className="container article-page">
      <span className="eyebrow">Contact</span>
      <h1>Let’s open the next door together.</h1>
      <p className="page-intro">
        Have a question about Academia Hub, a funding opportunity, or a potential partnership? We’d
        love to hear from you.
      </p>
      <div className="notice contact-channel">
        <span className="pill">
          <span className="tiny-dot" />
          Official enquiries
        </span>
        <a href={`mailto:${CONTACT_EMAIL}`}>
          <Mail size={16} />
          {CONTACT_EMAIL}
        </a>
        <small>
          Enquiries, partnership proposals, and corrections to anything you see here are welcome at
          this address.
        </small>
      </div>
      <h2>For students and partners</h2>
      <p>
        In the meantime, explore our application guides and demonstration opportunities. Always
        contact the official scholarship provider for questions about a real award.
      </p>
      <Link to="/resources" className="button primary">
        Explore resources →
      </Link>
    </div>
  );
}
