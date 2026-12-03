import { useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import cailinLogo from "@/assets/cailin-logo.svg";

type State = { status: "loading" } | { status: "signedOut" } | { status: "noAccess"; user: User } | { status: "ok"; user: User };

export function RtoAuthGate({ children }: { children: (user: User) => ReactNode }) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function check() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return setState({ status: "signedOut" });
      const { data: admin } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
      setState(admin ? { status: "ok", user: data.user } : { status: "noAccess", user: data.user });
    }
    const { data: sub } = supabase.auth.onAuthStateChange(() => { setTimeout(check, 0); });
    check();
    return () => sub.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message);
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/rto-dashboard` } });
      setMessage(error ? error.message : "Check your email to confirm your account, then sign in.");
    }
    setBusy(false);
  }

  if (state.status === "ok") return <>{children(state.user)}</>;
  return <div className="rto-workspace rto-dark flex min-h-screen items-center justify-center p-4">
    <div className="w-full max-w-sm rounded-md border bg-card p-6">
      <img src={cailinLogo} alt="Cailin Mining & Civil" className="mx-auto mb-6 h-12 w-36 object-contain" />
      {state.status === "loading" && <p className="text-center text-sm text-muted-foreground">Loading…</p>}
      {state.status === "noAccess" && <div className="space-y-4 text-center"><p className="text-sm">{state.user.email} does not have access to the RTO workspace.</p><Button variant="secondary" onClick={() => supabase.auth.signOut()}>Sign out</Button></div>}
      {state.status === "signedOut" && <form onSubmit={submit} className="space-y-4">
        <h1 className="text-center text-lg font-semibold">{mode === "in" ? "Sign in to RTO workspace" : "Create your account"}</h1>
        <label className="block space-y-2 text-xs font-medium">Email<Input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label className="block space-y-2 text-xs font-medium">Password<Input type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} /></label>
        {message && <p className="text-xs text-muted-foreground">{message}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{mode === "in" ? "Sign in" : "Create account"}</Button>
        <Button type="button" variant="link" className="w-full text-xs" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMessage(""); }}>{mode === "in" ? "First time? Create an account" : "Have an account? Sign in"}</Button>
      </form>}
    </div>
  </div>;
}
