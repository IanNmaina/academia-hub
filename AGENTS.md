<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Architecture decisions

- Keep the React application at the template root with TanStack Router; the hosting pipeline requires its file-based routes.
- Keep all persistent business data/authentication in the separately deployed `backend/` Django REST service; do not silently substitute Cloud or browser storage.
- Use `src/lib/django-api.ts` for HTTPS REST communication, public API-origin configuration and response parsing; do not embed credentials.
- Keep authentication tokens in request-independent React context memory; this avoids browser persistence and cross-request SSR leakage.
- Gate private React routes through `_authenticated` while enforcing owner/model permissions in every Django endpoint; UI gates are not security.
- Use Query loaders and query options for public catalog reads; fixed sample data is a clearly labelled no-service fallback, never verified data.
- Keep semantic colors/type/layout in `src/styles.css` and reusable public components under `src/components/academia/`; consistent brand styling prevents ad-hoc colors.
- Use Django-generated migrations in `backend/api/migrations/`, and place tests outside frontend routes; generators own schema/routing output.
- Model access groups use Django permissions rather than student profiles; profiles and personalization are explicitly out of initial scope.
- Resolve image pointers through `src/lib/media.ts`; an optional public media directory makes local and external hosting portable without exposing Lovable preview credentials.
