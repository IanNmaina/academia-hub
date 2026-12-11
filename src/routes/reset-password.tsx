import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { djangoApi, djangoConfigured } from "../lib/django-api";
import { pageMeta } from "../lib/meta";
export const Route = createFileRoute("/reset-password")({
  validateSearch: z.object({ uid: z.string().optional(), token: z.string().optional() }),
  head: () => pageMeta("Set new password", "Reset your Academia Hub account password."),
  component: Page,
});
function Page() {
  const { uid, token } = Route.useSearch();
  const [password, setPassword] = useState("");
  const mutation = useMutation({
    mutationFn: () =>
      djangoApi<{ detail: string }>("auth/password-reset-confirm/", {
        method: "POST",
        data: { uid, token, password },
      }),
  });
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Set a new password.</h1>
        {!djangoConfigured && (
          <div className="notice">Password reset is awaiting Django hosting.</div>
        )}
        {(!uid || !token) && <p>Open the reset link from your email.</p>}
        <form
          className="account-form"
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
        >
          <label>
            New password
            <input
              type="password"
              minLength={8}
              autoComplete="new-password"
              required
              value={password}
              disabled={!djangoConfigured || !uid || !token}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button
            className="button primary"
            disabled={!djangoConfigured || !uid || !token || mutation.isPending}
          >
            Update Password
          </button>
        </form>
        {mutation.data && <p role="status">{mutation.data.detail}</p>}
        {mutation.error && <p role="alert">{mutation.error.message}</p>}
        <Link className="text-link" to="/sign-in">
          Back to sign in →
        </Link>
      </div>
    </div>
  );
}
