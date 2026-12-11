import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { djangoApi, djangoConfigured } from "../lib/django-api";
import { pageMeta } from "../lib/meta";
export const Route = createFileRoute("/verify-email")({
  validateSearch: z.object({ token: z.string().optional() }),
  head: () => pageMeta("Confirm email", "Confirm your Academia Hub account email."),
  component: Page,
});
function Page() {
  const { token } = Route.useSearch();
  const mutation = useMutation({
    mutationFn: () =>
      djangoApi<{ detail: string }>("auth/verify-email/", { method: "POST", data: { token } }),
  });
  return (
    <div className="container article-page">
      <h1>Confirm your email.</h1>
      <p>Use your confirmation link to activate your account. You will then be able to sign in.</p>
      {!djangoConfigured && (
        <div className="notice">Email confirmation is awaiting Django hosting.</div>
      )}
      <button
        className="button primary"
        disabled={!djangoConfigured || !token || mutation.isPending || mutation.isSuccess}
        onClick={() => mutation.mutate()}
      >
        Confirm Email
      </button>
      {mutation.data && <p role="status">{mutation.data.detail}</p>}
      {mutation.error && <p role="alert">{mutation.error.message}</p>}
      <p>
        <Link className="text-link" to="/sign-in">
          Continue to sign in →
        </Link>
      </p>
    </div>
  );
}
