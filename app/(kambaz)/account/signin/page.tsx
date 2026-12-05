"use client";

import { isAxiosError } from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signin() {
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signin = async () => {
    setError("");
    setPending(true);
    try {
      const user = await client.signin(credentials);
      if (!user) return;
      setCurrentUser(user);
      router.push("/dashboard");
    } catch (error) {
      const message = isAxiosError<{ message: string }>(error)
        ? error.response?.data?.message
        : undefined;
      setError(message ?? "Unable to sign in.");
    } finally {
      setPending(false);
    }
  };

  return (
    <form id="wd-signin-screen" className="wd-signin-card" onSubmit={(event) => {
      event.preventDefault();
      if (!pending) void signin();
    }}>
      <h1>Sign in to Kambaz</h1>
      <label htmlFor="wd-signin-username">Username or Login ID</label>
      <input id="wd-signin-username" className="wd-username" autoComplete="username" required
        value={credentials.username}
        onChange={(event) => setCredentials({ ...credentials, username: event.target.value })}
      />
      <label htmlFor="wd-signin-password">Password</label>
      <input id="wd-signin-password" type="password" className="wd-password" autoComplete="current-password" required
        value={credentials.password}
        onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
      />
      {error && <p role="alert">{error}</p>}
      <button type="submit" id="wd-signin-btn" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <Link href="/account/signup" id="wd-signup-link">Sign up</Link>
    </form>
  );
}
