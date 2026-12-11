import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  MapPin,
  GraduationCap,
  CalendarDays,
  Bookmark,
  CheckCircle2,
} from "lucide-react";
import { formatDeadline, sampleOpportunities } from "../lib/opportunities";
import { djangoConfigured, fetchLiveOpportunity } from "../lib/django-api";
import { useAccount } from "../components/academia/auth";
import { djangoApi } from "../lib/django-api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { pageMeta } from "../lib/meta";
export const Route = createFileRoute("/scholarships/$id")({
  loader: async ({ params }) => {
    if (djangoConfigured) return fetchLiveOpportunity(params.id);
    const item = sampleOpportunities.find((x) => x.id === params.id);
    if (!item) throw notFound();
    return item;
  },
  head: ({ loaderData }) =>
    pageMeta(
      loaderData?.title ?? "Opportunity not found",
      loaderData?.description ?? "Explore Academia Hub opportunities.",
    ),
  errorComponent: () => (
    <div className="container page-content">
      <h1>Unable to load this opportunity</h1>
      <Link to="/scholarships">Browse scholarships</Link>
    </div>
  ),
  notFoundComponent: () => (
    <div className="container page-content">
      <h1>Opportunity not found</h1>
      <Link to="/scholarships">Browse scholarships</Link>
    </div>
  ),
  component: Detail,
});
function Detail() {
  const item = Route.useLoaderData();
  const { session } = useAccount();
  const client = useQueryClient();
  const track = useMutation({
    mutationFn: () =>
      djangoApi("applications/", {
        method: "POST",
        token: session?.token ?? "",
        data: { scholarship: item.id, status: "Interested", notes: "" },
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["dashboard"] }),
  });
  return (
    <div className="container detail-page">
      <Link to="/scholarships" className="text-link">
        <ArrowLeft size={16} />
        Back to opportunities
      </Link>
      {item.is_sample !== false && (
        <div className="notice">
          Illustrative sample — not a verified scholarship. No provider application link is
          available for this demonstration.
        </div>
      )}
      <div className="detail-grid">
        <article>
          <div className={`provider-mark ${item.tone}`}>{item.initials}</div>
          <p className="provider-name">{item.provider}</p>
          <h1>{item.title}</h1>
          <div className="detail-meta">
            <span>
              <MapPin size={17} />
              {item.country}
            </span>
            <span>
              <GraduationCap size={18} />
              {item.level}
            </span>
            <span>
              <CalendarDays size={17} />
              {formatDeadline(item.deadline)}
            </span>
          </div>
          <h2>About this opportunity</h2>
          <p>{item.description}</p>
          <h2>Eligibility overview</h2>
          <p>{item.eligibility}</p>
          <p className="small-muted">
            Meeting a summary requirement does not guarantee eligibility or funding. Always check
            the official provider requirements for real opportunities.
          </p>
          <h2>Documents to prepare</h2>
          <ul className="document-list">
            {item.documents.map((x) => (
              <li key={x}>
                <CheckCircle2 size={18} />
                {x}
              </li>
            ))}
          </ul>
          <h2>Your application journey</h2>
          <p>
            Academia Hub helps you organize your applications. Applications are submitted directly
            to providers, not through this platform.
          </p>
        </article>
        <aside className="detail-summary">
          <span className="eyebrow">OPPORTUNITY AT A GLANCE</span>
          <h2>{item.funding}</h2>
          <dl>
            <dt>Study level</dt>
            <dd>{item.level}</dd>
            <dt>Study destination</dt>
            <dd>{item.country}</dd>
            <dt>Sample deadline</dt>
            <dd>{formatDeadline(item.deadline)}</dd>
            <dt>Category</dt>
            <dd>{item.category}</dd>
          </dl>
          {session && djangoConfigured ? (
            <>
              <button
                className="button primary"
                disabled={track.isPending || track.isSuccess}
                onClick={() => track.mutate()}
              >
                {track.isSuccess ? "Added to your tracker" : "Track Application"}
              </button>
              {track.error && <p role="alert">{track.error.message}</p>}
              <Link className="text-link" to="/dashboard">
                View your dashboard →
              </Link>
            </>
          ) : (
            <>
              <Link to="/sign-in" className="button primary">
                <Bookmark size={17} />
                Sign in to save
              </Link>
              <p>Saving and tracking will be available once the Django service is connected.</p>
            </>
          )}
          {item.is_sample === false && item.official_url && (
            <a
              className="button secondary"
              href={item.official_url}
              target="_blank"
              rel="noreferrer"
            >
              Official Application ↗
            </a>
          )}
          <Link to="/resources" className="text-link">
            Prepare your application →
          </Link>
        </aside>
      </div>
    </div>
  );
}
