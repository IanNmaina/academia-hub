import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "../components/academia/auth";
import { pageMeta } from "../lib/meta";
export const Route = createFileRoute("/register")({
  head: () => pageMeta("Register", "Secure Academia Hub student accounts."),
  component: Page,
});
function Page() {
  return <AuthForm mode="register" />;
}
