import { queryOptions } from "@tanstack/react-query";
import { djangoConfigured, fetchLiveCatalog } from "./django-api";
import { filterOpportunities, sampleOpportunities } from "./opportunities";
import type { CatalogFilters } from "../components/academia/catalog";
export const catalogQuery = (filters: CatalogFilters) =>
  queryOptions({
    queryKey: ["opportunities", filters],
    queryFn: async () => {
      if (djangoConfigured) {
        const data = await fetchLiveCatalog(filters);
        return { ...data, demo: false, pageSize: 12 };
      }
      const items = filterOpportunities(
        sampleOpportunities,
        filters.q,
        filters.level,
        filters.country,
        filters.funding,
      ).sort((a, b) =>
        filters.sort === "title"
          ? a.title.localeCompare(b.title)
          : a.deadline.localeCompare(b.deadline),
      );
      const page = Math.max(1, Math.min(filters.page ?? 1, Math.ceil(items.length / 3) || 1));
      return {
        count: items.length,
        results: items.slice((page - 1) * 3, page * 3),
        demo: true,
        pageSize: 3,
      };
    },
  });
