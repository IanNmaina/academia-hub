import { createFileRoute } from "@tanstack/react-router";
import { Suspense, useState } from "react";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "../../components/academia/auth";
import { djangoApi } from "../../lib/django-api";
import { pageMeta } from "../../lib/meta";
type Managed = {
  id: number;
  title: string;
  published: boolean;
  featured: boolean;
  is_sample: boolean;
};
export const Route = createFileRoute("/_authenticated/admin")({
  head: () => pageMeta("Administration", "Manage Academia Hub opportunities."),
  errorComponent: () => (
    <div className="container page-content">
      <h1>Administration unavailable.</h1>
      <p>Check your account permissions or try again later.</p>
    </div>
  ),
  component: Page,
});
function Page() {
  const { session } = useAccount();
  return session?.user.is_staff ? (
    <Suspense fallback={<div className="container page-content">Loading administration…</div>}>
      <Admin />
    </Suspense>
  ) : (
    <div className="container page-content">
      <h1>Administrator access required.</h1>
    </div>
  );
}
function Admin() {
  const { session } = useAccount();
  const token = session?.token ?? "";
  const client = useQueryClient();
  const [title, setTitle] = useState("");
  const { data } = useSuspenseQuery({
    queryKey: ["administration", session?.user.email],
    queryFn: async () => ({
      stats: await djangoApi<Record<string, number>>("admin/dashboard/", { token }),
      list: await djangoApi<{ results: Managed[] }>("scholarships/", { token }),
    }),
  });
  const mutate = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) =>
      djangoApi(`scholarships/${id}/`, { method: "PATCH", token, data }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["administration"] }),
  });
  return (
    <div className="container page-content">
      <span className="eyebrow">ACADEMIA HUB ADMINISTRATION</span>
      <h1>Platform overview.</h1>
      <div className="dashboard-stats">
        {Object.entries(data.stats).map(([key, value]) => (
          <div key={key}>
            <strong>{value}</strong>
            <span>{key}</span>
          </div>
        ))}
      </div>
      <h2>Scholarship management</h2>
      <p className="page-intro">
        Your account’s Django permissions are checked for every change. This overview shows the
        first page of records; complete record creation and deletion are available in the separate
        Django administration service.
      </p>
      {data.list.results.map((item) => (
        <div className="application-row" key={item.id}>
          <h3>{item.title}</h3>
          <div className="admin-actions">
            <button
              className="button secondary"
              disabled={mutate.isPending}
              onClick={() => mutate.mutate({ id: item.id, data: { published: !item.published } })}
            >
              {item.published ? "Unpublish" : "Publish"}
            </button>
            <button
              className="button secondary"
              disabled={mutate.isPending}
              onClick={() => mutate.mutate({ id: item.id, data: { featured: !item.featured } })}
            >
              {item.featured ? "Unfeature" : "Feature"}
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (title.trim()) mutate.mutate({ id: item.id, data: { title } });
              }}
            >
              <input
                aria-label={`New title for ${item.title}`}
                placeholder="New title"
                onChange={(e) => setTitle(e.target.value)}
              />
              <button className="button secondary">Update Title</button>
            </form>
          </div>
        </div>
      ))}
      {mutate.error && <p role="alert">{mutate.error.message}</p>}
    </div>
  );
}
