import { createFileRoute, Outlet, ClientOnly } from "@tanstack/react-router";
import { useAccount, AuthForm } from "../components/academia/auth";
export const Route = createFileRoute("/_authenticated")({ component: Gate });
function Gate() {
  return (
    <ClientOnly fallback={<div className="container page-content">Loading your account…</div>}>
      <AccountGate />
    </ClientOnly>
  );
}
function AccountGate() {
  const { session } = useAccount();
  return session ? <Outlet /> : <AuthForm mode="login" />;
}
