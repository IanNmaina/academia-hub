import { createContext, useContext, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import logo from "../../assets/academia-hub-logo.png.asset.json";
import { mediaUrl } from "../../lib/media";
import { djangoApi, djangoConfigured } from "../../lib/django-api";
type Session = { token: string; user: { email: string; is_staff: boolean } };
const AuthContext = createContext<{
  session: Session | null;
  login: (data: Session) => void;
  logout: () => Promise<void>;
}>({ session: null, login: () => {}, logout: async () => {} });
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const client = useQueryClient();
  return (
    <AuthContext.Provider
      value={{
        session,
        login: setSession,
        logout: async () => {
          if (session) await djangoApi("auth/logout/", { method: "POST", token: session.token });
          setSession(null);
          client.clear();
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export const useAccount = () => useContext(AuthContext);
export function AuthForm({ mode }: { mode: "login" | "register" | "forgot" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const account = useAccount();
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: async () => {
      if (mode === "login") {
        const result = await djangoApi<Session>("auth/login/", {
          method: "POST",
          data: { email, password },
        });
        account.login(result);
        await navigate({ to: "/dashboard" });
      } else {
        const result = await djangoApi<{ detail: string }>(
          mode === "register" ? "auth/register/" : "auth/password-reset/",
          { method: "POST", data: { email, ...(mode === "register" ? { password } : {}) } },
        );
        setMessage(result.detail);
      }
    },
    onError: (error) => setMessage(error.message),
  });
  return (
    <div className="auth-page">
      <div className="auth-card">
        <img
          className="auth-logo"
          src={mediaUrl(logo)}
          alt="Academia Hub shield"
          width={54}
          height={64}
        />
        <h1>
          {mode === "login"
            ? "Welcome back."
            : mode === "register"
              ? "Your next chapter starts here."
              : "Reset your password."}
        </h1>
        <p>Discover Opportunities. Fund Your Future.</p>
        {!djangoConfigured && (
          <div className="notice">
            Accounts are awaiting external Django hosting. No personal information can be submitted
            on this preview.
          </div>
        )}
        <form
          className="account-form"
          onSubmit={(e) => {
            e.preventDefault();
            setMessage("");
            mutation.mutate();
          }}
        >
          <label>
            Email address
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              disabled={!djangoConfigured}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          {mode !== "forgot" && (
            <label>
              Password
              <input
                type="password"
                minLength={8}
                required
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                disabled={!djangoConfigured}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
          )}
          <button className="button primary" disabled={!djangoConfigured || mutation.isPending}>
            {mutation.isPending
              ? "Please wait…"
              : mode === "login"
                ? "Sign In"
                : mode === "register"
                  ? "Create Account"
                  : "Send Reset Link"}
          </button>
        </form>
        {message && <p role="status">{message}</p>}
        {mode === "login" ? (
          <div className="auth-links">
            <Link to="/forgot-password">Forgot password?</Link>
            <Link to="/register">Create an account</Link>
          </div>
        ) : (
          <div className="auth-links">
            <Link to="/sign-in">Back to sign in</Link>
          </div>
        )}
        <Link to="/scholarships" className="text-link">
          Explore without an account →
        </Link>
      </div>
    </div>
  );
}
