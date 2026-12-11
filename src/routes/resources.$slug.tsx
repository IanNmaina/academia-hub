import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { resources } from "../lib/resources";
import { pageMeta } from "../lib/meta";
export const Route = createFileRoute("/resources/$slug")({
  loader: ({ params }) => {
    const item = resources.find((x) => x.slug === params.slug);
    if (!item) throw notFound();
    return item;
  },
  head: ({ loaderData }) =>
    pageMeta(
      loaderData?.title ?? "Resource not found",
      loaderData?.intro ?? "Academia Hub educational resources",
    ),
  errorComponent: () => (
    <div className="page-content container">
      Unable to load this guide. <Link to="/resources">All resources</Link>
    </div>
  ),
  notFoundComponent: () => (
    <div className="page-content container">
      Guide not found. <Link to="/resources">All resources</Link>
    </div>
  ),
  component: Page,
});
function Page() {
  const item = Route.useLoaderData();
  return (
    <article className="container article-page">
      <Link className="text-link" to="/resources">
        ← All resources
      </Link>
      <span className="eyebrow">{item.category}</span>
      <h1>{item.title}</h1>
      <p className="page-intro">{item.intro}</p>
      {item.steps.map(([heading, text], i) => (
        <section key={heading}>
          <span className="eyebrow">STEP 0{i + 1}</span>
          <h2>{heading}</h2>
          <p>{text}</p>
        </section>
      ))}
      <div className="notice">
        General educational guidance, not a guarantee of admission or funding. Always follow the
        provider’s current instructions.
      </div>
      <Link to="/scholarships" className="button primary">
        Explore opportunities →
      </Link>
    </article>
  );
}
