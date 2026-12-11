import { Search, SlidersHorizontal, X } from "lucide-react";
import { OpportunityCard } from "./opportunity-card";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogQuery } from "../../lib/catalog-query";
export type CatalogFilters = {
  q?: string | undefined;
  level?: string | undefined;
  country?: string | undefined;
  funding?: string | undefined;
  sort?: string | undefined;
  page?: number | undefined;
};
export function Catalog({
  filters,
  change,
  title = "Find your next opportunity.",
}: {
  filters: CatalogFilters;
  change: (next: CatalogFilters) => void;
  title?: string | undefined;
}) {
  const { data } = useSuspenseQuery(catalogQuery(filters));
  const items = data.results;
  const count = data.count;
  const pageSize = data.pageSize;
  const page = Math.max(1, Math.min(filters.page ?? 1, Math.ceil(count / pageSize) || 1));
  return (
    <div className="container catalog-page">
      <span className="eyebrow">DISCOVER OPPORTUNITIES. FUND YOUR FUTURE.</span>
      <h1>{title}</h1>
      <p className="page-intro">
        Explore scholarships, grants, fellowships, and possibilities that take you further.
      </p>
      {data.demo && (
        <div className="notice">
          Demonstration catalog · All records below are illustrative and not verified live offers.
          Persistent accounts and listings will connect when the Django service is hosted.
        </div>
      )}
      <div className="catalog-layout">
        <aside className="filters">
          <h2>
            <SlidersHorizontal size={18} />
            Refine your search
          </h2>
          <label>
            Keyword
            <div className="filter-search">
              <Search size={17} />
              <input
                aria-label="Keyword"
                placeholder="Search opportunities"
                value={filters.q ?? ""}
                onChange={(e) => change({ ...filters, q: e.target.value, page: 1 })}
              />
            </div>
          </label>
          {[
            { key: "level", label: "Study level", values: ["Undergraduate", "Masters", "PhD"] },
            {
              key: "country",
              label: "Country",
              values: [
                "Kenya",
                "United Kingdom",
                "Germany",
                "Canada",
                "South Africa",
                "International",
              ],
            },
            {
              key: "funding",
              label: "Funding type",
              values: ["Fully funded", "Partial funding", "Research grant"],
            },
          ].map((group) => (
            <label key={group.key}>
              {group.label}
              <select
                aria-label={group.label}
                value={filters[group.key as "level"] ?? ""}
                onChange={(e) => change({ ...filters, [group.key]: e.target.value, page: 1 })}
              >
                <option value="">All {group.label.toLowerCase()}s</option>
                {group.values.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          ))}
          <button className="text-link" onClick={() => change({})}>
            <X size={15} />
            Clear filters
          </button>
        </aside>
        <div>
          <div className="results-bar">
            <strong>
              {count} {data.demo ? "sample " : ""}
              {count === 1 ? "opportunity" : "opportunities"}
            </strong>
            <label>
              Sort by{" "}
              <select
                aria-label="Sort opportunities"
                value={filters.sort ?? "deadline"}
                onChange={(e) => change({ ...filters, sort: e.target.value, page: 1 })}
              >
                <option value="deadline">Upcoming deadline</option>
                <option value="title">Title A–Z</option>
              </select>
            </label>
          </div>
          <div className="catalog-cards">
            {items.map((item) => (
              <OpportunityCard item={item} key={item.id} />
            ))}
          </div>
          {items.length === 0 && (
            <div className="empty-state">
              <Search size={35} />
              <h2>No matching opportunities</h2>
              <p>Try another keyword or broaden your filters.</p>
              <button className="button primary" onClick={() => change({})}>
                Clear filters
              </button>
            </div>
          )}
          {count > pageSize && (
            <div className="pagination">
              <button disabled={page === 1} onClick={() => change({ ...filters, page: page - 1 })}>
                Previous
              </button>
              <span>
                Page {page} of {Math.ceil(count / pageSize)}
              </span>
              <button
                disabled={page >= Math.ceil(count / pageSize)}
                onClick={() => change({ ...filters, page: page + 1 })}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
