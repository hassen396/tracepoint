"use client";

import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, "");

  return (
    <form action={action} className="owner-login">
      <div className="owner-field">
        <label htmlFor="owner-username">Username</label>
        <input id="owner-username" name="username" autoComplete="username" maxLength={64} required />
      </div>
      <div className="owner-field">
        <label htmlFor="owner-password">Password</label>
        <input id="owner-password" name="password" type="password" autoComplete="current-password" maxLength={72} required />
      </div>
      {error && <p className="owner-notice" role="alert">{error}</p>}
      <button type="submit" className="button button-primary" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
