export type Opportunity = {
  id: string;
  title: string;
  provider: string;
  country: string;
  level: string;
  funding: string;
  deadline: string;
  category: string;
  description: string;
  initials: string;
  tone: string;
  eligibility: string;
  documents: string[];
  is_sample?: boolean;
  official_url?: string;
};
// A fixed demonstration set, not a verified scholarship catalog.
export const sampleOpportunities: Opportunity[] = [
  {
    id: "global-masters",
    title: "Global Excellence Masters Scholarship",
    provider: "International University Network",
    country: "United Kingdom",
    level: "Masters",
    funding: "Fully funded",
    deadline: "2027-03-15",
    category: "University",
    description:
      "Advance your studies with support for tuition, living expenses, and academic development at a participating university.",
    initials: "GU",
    tone: "navy",
    eligibility:
      "A completed undergraduate degree and a strong academic record. Open to international applicants; provider-specific requirements apply.",
    documents: ["Academic transcripts", "Personal statement", "Two academic references"],
  },
  {
    id: "africa-leaders",
    title: "African Future Leaders Programme",
    provider: "African Education Foundation",
    country: "Kenya",
    level: "Undergraduate",
    funding: "Fully funded",
    deadline: "2027-04-30",
    category: "Foundation",
    description:
      "An illustrative funding programme for talented students committed to making a positive impact in their communities.",
    initials: "AF",
    tone: "green",
    eligibility:
      "African students seeking their first undergraduate degree. Demonstrated leadership and financial need.",
    documents: ["School transcripts", "Leadership statement", "Proof of nationality"],
  },
  {
    id: "research-fellowship",
    title: "International Research Fellowship",
    provider: "Global Research Institute",
    country: "Germany",
    level: "PhD",
    funding: "Research grant",
    deadline: "2027-05-20",
    category: "Fellowship",
    description:
      "Explore new ideas through a supported research placement with an international academic community.",
    initials: "GR",
    tone: "purple",
    eligibility:
      "Current doctoral candidates with a research proposal and support from their home institution.",
    documents: ["Research proposal", "Academic CV", "Supervisor reference"],
  },
  {
    id: "stem-bursary",
    title: "Women in STEM Education Bursary",
    provider: "STEM Futures Foundation",
    country: "South Africa",
    level: "Undergraduate",
    funding: "Partial funding",
    deadline: "2027-06-01",
    category: "Bursary",
    description:
      "An example bursary supporting women pursuing science, technology, engineering, and mathematics.",
    initials: "SF",
    tone: "green",
    eligibility:
      "Women enrolling in an undergraduate STEM programme. Financial need is considered.",
    documents: ["Admission letter", "School transcripts", "Motivation letter"],
  },
  {
    id: "public-policy",
    title: "Public Policy Graduate Award",
    provider: "Education for Change",
    country: "Canada",
    level: "Masters",
    funding: "Partial funding",
    deadline: "2027-07-10",
    category: "Government",
    description:
      "An illustrative graduate award for students interested in public service and sustainable development.",
    initials: "EC",
    tone: "navy",
    eligibility:
      "Graduates applying to a public policy programme with relevant community experience.",
    documents: ["Academic CV", "Personal statement", "Degree certificate"],
  },
  {
    id: "innovation-grant",
    title: "Young Scholars Innovation Grant",
    provider: "Future Knowledge Network",
    country: "International",
    level: "PhD",
    funding: "Research grant",
    deadline: "2027-08-12",
    category: "Research",
    description:
      "An example research grant for early-career scholars developing interdisciplinary solutions.",
    initials: "FK",
    tone: "purple",
    eligibility:
      "Doctoral researchers with an original interdisciplinary project and an institutional affiliation.",
    documents: ["Project proposal", "Budget outline", "Institutional reference"],
  },
];
export function filterOpportunities(
  items: Opportunity[],
  q = "",
  level = "",
  country = "",
  funding = "",
) {
  return items.filter(
    (item) =>
      (!q ||
        `${item.title} ${item.provider} ${item.description} ${item.category}`
          .toLowerCase()
          .includes(q.toLowerCase())) &&
      (!level || item.level === level) &&
      (!country || item.country === country) &&
      (!funding || item.funding === funding),
  );
}
export function formatDeadline(value: string) {
  return new Date(`${value}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
