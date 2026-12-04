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
    <form id="wd-signin-screen" onSubmit={(event) => {
      event.preventDefault();
      if (!pending) void signin();
    }}>
      <h3>Sign in</h3>
      <input
        placeholder="Username or Login ID"
        className="wd-username"
        aria-label="username"
        autoComplete="username"
        value={credentials.username}
        onChange={(event) => setCredentials({ ...credentials, username: event.target.value })}
      />{" "}
      <br />
      <input
        placeholder="password"
        type="password"
        className="wd-password"
        aria-label="password"
        autoComplete="current-password"
        value={credentials.password}
        onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
      />{" "}
      <br />
      <button type="submit" id="wd-signin-btn" disabled={pending}>
        Sign in
      </button>{" "}
      {error && <p role="alert">{error}</p>}
      <br />
      <Link href="/account/signup" id="wd-signup-link">
        Sign up
      </Link>
    </form>
  );
}
