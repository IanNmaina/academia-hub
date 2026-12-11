import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Catalog } from "../components/academia/catalog";
import { catalogQuery } from "../lib/catalog-query";
import { pageMeta } from "../lib/meta";
export const Route = createFileRoute("/scholarships/")({
  validateSearch: z.object({
    q: z.string().optional(),
    level: z.string().optional(),
    country: z.string().optional(),
    funding: z.string().optional(),
    sort: z.string().optional(),
    page: z.number().optional(),
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(catalogQuery(deps)),
  errorComponent: () => (
    <div className="container page-content">
      <h1>Opportunities are unavailable.</h1>
      <p>Please try again later.</p>
    </div>
  ),
  notFoundComponent: () => <div className="container page-content">Page not found.</div>,
  head: () =>
    pageMeta(
      "Scholarships",
      "Explore education funding by study level, destination and funding type.",
    ),
  component: Page,
});
function Page() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <Catalog
      filters={filters}
      change={(search) => navigate({ search })}
      title="Find your next opportunity."
    />
  );
}
