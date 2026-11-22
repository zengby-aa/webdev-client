"use client";

import { isAxiosError } from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signup() {
  const [user, setUser] = useState({ username: "", password: "" });
  const [verification, setVerification] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signup = async () => {
    setError("");
    if (verification && verification !== user.password) {
      setError("Passwords do not match");
      return;
    }
    setPending(true);
    try {
      const current = await client.signup(user);
      setCurrentUser(current);
      router.push("/account/profile");
    } catch (error) {
      const message = isAxiosError<{ message: string }>(error)
        ? error.response?.data?.message
        : undefined;
      setError(message ?? "Unable to sign up.");
    } finally {
      setPending(false);
    }
  };

  return (
    <form id="wd-signup-screen" className="w-full max-w-sm" onSubmit={(event) => {
      event.preventDefault();
      if (!pending) void signup();
    }}>
      <h3 className="m-0 mb-3 text-2xl font-semibold">Sign up</h3>
      <input
        placeholder="username"
        className="wd-username mb-2 box-border w-full rounded border border-neutral-300 bg-white px-3 py-2"
        aria-label="username"
        autoComplete="username"
        required
        value={user.username}
        onChange={(event) => setUser({ ...user, username: event.target.value })}
      />

      <input
        placeholder="password"
        type="password"
        className="wd-password mb-2 box-border w-full rounded border border-neutral-300 bg-white px-3 py-2"
        aria-label="password"
        autoComplete="new-password"
        required
        value={user.password}
        onChange={(event) => setUser({ ...user, password: event.target.value })}
      />

      <input
        placeholder="verify password"
        type="password"
        aria-label="verify password"
        autoComplete="new-password"
        value={verification}
        onChange={(event) => setVerification(event.target.value)}
        className="wd-password-verify mb-2 box-border w-full rounded border border-neutral-300 bg-white px-3 py-2"
      />

      <button id="wd-signup-btn" type="submit" disabled={pending} className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white disabled:opacity-50">Sign up</button>
      {error && <p role="alert" className="mb-2 text-red-800">{error}</p>}

      <Link href="/account/signin">Sign in</Link>
    </form>
  );
}
