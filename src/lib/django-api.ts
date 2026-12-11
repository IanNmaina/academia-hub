import { z } from "zod";
import type { Opportunity } from "./opportunities";
// A public service URL, never a private credential. Set after external Django deployment.
const serviceUrl =
  (import.meta.env["VITE_DJANGO_API_URL"] as string | undefined)?.replace(/\/$/, "") ?? "";
export const djangoConfigured = Boolean(serviceUrl);
export async function djangoApi<T>(
  path: string,
  options: { method?: string; data?: unknown; token?: string } = {},
): Promise<T> {
  if (!serviceUrl)
    throw new Error(
      "Student services are awaiting Django hosting. You can still explore the sample catalog.",
    );
  const response = await fetch(`${serviceUrl}/api/${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Token ${options.token}` } : {}),
    },
    ...(options.data !== undefined ? { body: JSON.stringify(options.data) } : {}),
  });
  if (response.status === 204) return undefined as T;
  const payload: unknown = await response.json();
  if (!response.ok) {
    const detail =
      typeof payload === "object" && payload !== null && "detail" in payload
        ? String(payload.detail)
        : "Please check your information and try again.";
    throw new Error(detail);
  }
  return payload as T;
}
const opportunitySchema = z.object({
  id: z.union([z.number(), z.string()]).transform(String),
  title: z.string(),
  provider: z.string(),
  country: z.string(),
  level: z.string(),
  funding: z.string(),
  deadline: z.string(),
  category: z.string(),
  description: z.string(),
  initials: z.string(),
  tone: z.string(),
  eligibility: z.string(),
  documents: z.array(z.string()),
  is_sample: z.boolean(),
  official_url: z.string(),
});
export type LiveOpportunity = Opportunity & { is_sample: boolean; official_url: string };
export async function fetchLiveOpportunity(id: string): Promise<LiveOpportunity> {
  return opportunitySchema.parse(
    await djangoApi<unknown>(`scholarships/${encodeURIComponent(id)}/`),
  );
}
export async function fetchLiveCatalog(filters: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  const data = z
    .object({ count: z.number(), results: z.array(opportunitySchema) })
    .parse(await djangoApi<unknown>(`scholarships/?${params}`));
  return data;
}
