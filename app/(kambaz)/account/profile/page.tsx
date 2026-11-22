"use client";

import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Profile() {
  const { currentUser, setCurrentUser } = useAccountContext();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const run = async (action: () => Promise<void>, fallback: string) => {
    setPending(true);
    setMessage("");
    setError("");
    try {
      await action();
    } catch (error) {
      setError(isAxiosError<{ message: string }>(error)
        ? error.response?.data?.message ?? fallback
        : fallback);
    } finally {
      setPending(false);
    }
  };

  const updateProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!currentUser || pending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = String(fields.get("password"));
    const profile = {
      _id: currentUser._id,
      username: String(fields.get("username")),
      firstName: String(fields.get("firstName")),
      lastName: String(fields.get("lastName")),
      dob: String(fields.get("dob")),
      email: String(fields.get("email")),
      ...(password ? { password } : {}),
    };
    void run(async () => {
      const user = await client.updateUser(profile);
      setCurrentUser(user);
      const passwordInput = form.elements.namedItem("password");
      if (passwordInput instanceof HTMLInputElement) passwordInput.value = "";
      setMessage("Profile updated.");
    }, "Unable to update profile.");
  };

  const signout = () => run(async () => {
    await client.signout();
    setCurrentUser(null);
    router.push("/account/signin");
  }, "Unable to sign out.");

  return (
    <form id="wd-profile-screen" className="w-full max-w-sm" onSubmit={updateProfile}>
      <h3 className="m-0 mb-3 text-2xl font-semibold">Profile</h3>
      <input
        defaultValue={currentUser?.username ?? ""}
        name="username"
        required
        placeholder="username"
        className="wd-username mb-2 box-border w-full rounded border border-neutral-300 bg-white px-3 py-2"
      />

      <input
        placeholder="password"
        type="password"
        name="password"
        autoComplete="new-password"
        className="wd-password mb-2 box-border w-full rounded border border-neutral-300 bg-white px-3 py-2"
      />

      <input className="mb-2 box-border w-full rounded border border-neutral-300 bg-white px-3 py-2" name="firstName" defaultValue={currentUser?.firstName ?? ""} placeholder="First Name" id="wd-firstname" />

      <input className="mb-2 box-border w-full rounded border border-neutral-300 bg-white px-3 py-2"
        defaultValue={currentUser?.lastName ?? ""}
        placeholder="Last Name"
        name="lastName"
        id="wd-lastname"
      />

      <input className="mb-2 box-border w-full rounded border border-neutral-300 bg-white px-3 py-2" name="dob" defaultValue={currentUser?.dob ?? ""} type="date" id="wd-dob" />

      <input className="mb-2 box-border w-full rounded border border-neutral-300 bg-white px-3 py-2" name="email" defaultValue={currentUser?.email ?? ""} type="email" id="wd-email" />

      <select disabled aria-label="Role" className="mb-2 box-border w-full rounded border border-neutral-300 bg-white px-3 py-2" value={currentUser?.role ?? "USER"} id="wd-role">
        <option value="USER">User</option>
        <option value="ADMIN">Admin</option>
        <option value="FACULTY">Faculty</option>
        <option value="STUDENT">Student</option>
      </select>

      <button id="wd-update-profile-btn" type="submit" disabled={!currentUser || pending} className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-white disabled:opacity-50">Save</button>
      <button id="wd-signout-btn" type="button" disabled={pending} onClick={signout} className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-white disabled:opacity-50">Sign out</button>
      {message && <p role="status">{message}</p>}
      {error && <p role="alert" className="text-red-800">{error}</p>}
    </form>
  );
}
