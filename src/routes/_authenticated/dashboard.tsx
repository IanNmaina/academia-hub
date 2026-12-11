import { createFileRoute, Link } from "@tanstack/react-router";
import { Suspense, useState } from "react";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "../../components/academia/auth";
import { djangoApi } from "../../lib/django-api";
import { pageMeta } from "../../lib/meta";
import type { Opportunity } from "../../lib/opportunities";
type Tracked = { id: number; status: string; notes: string; detail: Opportunity };
type Saved = { id: number; detail: Opportunity };
export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => pageMeta("My Dashboard", "Your saved opportunities and application progress."),
  errorComponent: () => (
    <div className="container page-content">
      <h1>Student services are unavailable.</h1>
      <p>Please try again later.</p>
      <Link to="/scholarships">Browse opportunities</Link>
    </div>
  ),
  component: Page,
});
function Page() {
  return (
    <Suspense fallback={<div className="container page-content">Loading your opportunities…</div>}>
      <Dashboard />
    </Suspense>
  );
}
function Dashboard() {
  const { session } = useAccount();
  const token = session?.token ?? "";
  const client = useQueryClient();
  const { data } = useSuspenseQuery({
    queryKey: ["dashboard", session?.user.email],
    queryFn: async () => ({
      summary: await djangoApi<{
        saved_count: number;
        application_count: number;
        upcoming_deadlines: Opportunity[];
      }>("student/dashboard/", { token }),
      saved: await djangoApi<{ results: Saved[] }>("student/saved-scholarships/", { token }),
      applications: await djangoApi<{ results: Tracked[] }>("applications/", { token }),
    }),
  });
  const remove = useMutation({
    mutationFn: (id: number) =>
      djangoApi(`student/saved-scholarships/${id}/`, { method: "DELETE", token }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["dashboard"] }),
  });
  return (
    <div className="container page-content">
      <span className="eyebrow">YOUR NEXT CHAPTER</span>
      <h1>Welcome to your dashboard.</h1>
      <p className="page-intro">{session?.user.email}</p>
      <div className="dashboard-stats">
        <div>
          <strong>{data.summary.saved_count}</strong>
          <span>Saved opportunities</span>
        </div>
        <div>
          <strong>{data.summary.application_count}</strong>
          <span>Applications tracked</span>
        </div>
        <div>
          <strong>{data.summary.upcoming_deadlines.length}</strong>
          <span>Deadlines in 30 days</span>
        </div>
      </div>
      <h2>Saved opportunities</h2>
      {data.saved.results.length === 0 ? (
        <p className="page-intro">
          No saved opportunities yet.{" "}
          <Link className="text-link" to="/scholarships">
            Explore funding →
          </Link>
        </p>
      ) : (
        data.saved.results.map((x) => (
          <div className="dashboard-row" key={x.id}>
            <Link to="/scholarships/$id" params={{ id: String(x.detail.id) }}>
              {x.detail.title}
            </Link>
            <button className="text-link" onClick={() => remove.mutate(x.id)}>
              Remove
            </button>
          </div>
        ))
      )}
      {remove.error && <p role="alert">{remove.error.message}</p>}
      <h2>Application progress</h2>
      <p className="small-muted">Tracking does not submit an application to the provider.</p>
      {data.applications.results.length === 0 ? (
        <p className="page-intro">Your tracked applications will appear here.</p>
      ) : (
        data.applications.results.map((x) => <ApplicationRow item={x} token={token} key={x.id} />)
      )}
      <h2>Upcoming deadlines</h2>
      {data.summary.upcoming_deadlines.map((x) => (
        <div className="dashboard-row" key={x.id}>
          <strong>{x.title}</strong>
          <span>{x.deadline}</span>
        </div>
      ))}
      <div className="notice">
        Personalized recommendations are not available yet. Use opportunity search to find funding
        that fits your goals.
      </div>
      {session?.user.is_staff && (
        <Link to="/admin" className="button primary">
          Administration →
        </Link>
      )}
    </div>
  );
}
function ApplicationRow({ item, token }: { item: Tracked; token: string }) {
  const [notes, setNotes] = useState(item.notes);
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: (data: { status?: string; notes?: string }) =>
      djangoApi(`applications/${item.id}/`, { method: "PATCH", data, token }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["dashboard"] }),
  });
  return (
    <div className="application-row">
      <h3>{item.detail.title}</h3>
      <label>
        Application status
        <select
          aria-label={`Status for ${item.detail.title}`}
          value={item.status}
          onChange={(e) => mutation.mutate({ status: e.target.value })}
        >
          {[
            "Interested",
            "Preparing",
            "Ready to Apply",
            "Submitted",
            "Under Review",
            "Successful",
            "Unsuccessful",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label>
        Personal notes
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <button
        className="button secondary"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate({ notes })}
      >
        Save Notes
      </button>
      {mutation.error && <p role="alert">{mutation.error.message}</p>}
    </div>
  );
}
