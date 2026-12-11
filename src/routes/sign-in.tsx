import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "../components/academia/auth";
import { pageMeta } from "../lib/meta";
export const Route = createFileRoute("/sign-in")({
  head: () => pageMeta("Sign-In", "Secure Academia Hub student accounts."),
  component: Page,
});
function Page() {
  return <AuthForm mode="login" />;
}
