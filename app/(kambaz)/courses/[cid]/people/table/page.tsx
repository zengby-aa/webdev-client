"use client";

import { isAxiosError } from "axios";
import { use, useEffect, useState, type FormEvent } from "react";
import { FaUserCircle } from "react-icons/fa";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../client";

export default function PeopleTable({
  params,
}: {
  params: Promise<{ cid: string }>;
}) {
  const { cid } = use(params);
  const { currentUser } = useAccountContext();
  return <CoursePeople key={`${cid}/${currentUser?._id}`} cid={cid} faculty={currentUser?.role === "FACULTY"} />;
}

function CoursePeople({ cid, faculty }: { cid: string; faculty: boolean }) {
  const [enrolled, setEnrolled] = useState<client.Person[]>([]);
  const [editing, setEditing] = useState<client.Person | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const canManage = faculty && !loading;

  useEffect(() => {
    let active = true;
    client.findUsersForCourse(cid).then((users) => {
      if (active) setEnrolled(users);
    }).catch(() => {
      if (active) setError("Sign in and enroll in this course to view its people.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [cid]);

  async function changePeople(action: () => Promise<void>) {
    setSaving(true);
    setError("");
    try {
      await action();
      setEditing(null);
      setEnrolled(await client.findUsersForCourse(cid));
    } catch (error) {
      setError(isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message ?? "Unable to change the course roster."
        : "Unable to change the course roster.");
    } finally {
      setSaving(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const names = { firstName: String(fields.get("firstName")), lastName: String(fields.get("lastName")) };
    void changePeople(async () => {
      if (editing) await client.updateUser(cid, editing._id, names);
      else await client.createUser(cid, {
        ...names, username: String(fields.get("username")), password: String(fields.get("password")),
      });
      form.reset();
    });
  }
  return (
    <div id="wd-people-table" className="overflow-x-auto">
      {loading && <p role="status">Loading people…</p>}
      {error && <p role="alert">{error}</p>}
      {canManage && (
        <form key={editing?._id ?? "new"} onSubmit={save} className="mb-3 flex flex-wrap gap-2">
          {!editing && <>
            <input aria-label="Username" name="username" placeholder="Username" required className="rounded border px-2" />
            <input aria-label="Password" name="password" placeholder="Password" type="password" required className="rounded border px-2" />
          </>}
          <input aria-label="First Name" name="firstName" placeholder="First Name" defaultValue={editing?.firstName} required className="rounded border px-2" />
          <input aria-label="Last Name" name="lastName" placeholder="Last Name" defaultValue={editing?.lastName} required className="rounded border px-2" />
          <button type="submit" disabled={saving} className="rounded bg-blue-700 px-3 text-white">{editing ? "Save" : "Add Student"}</button>
          {editing && <button type="button" disabled={saving} onClick={() => setEditing(null)}>Cancel</button>}
        </form>
      )}
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Login ID</th>
            <th className="p-2">Section</th>
            <th className="p-2">Role</th>
            <th className="p-2">Last Activity</th>
            <th className="p-2">Total Activity</th>
            {canManage && <th className="p-2">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {enrolled.map((user) => (
            <tr key={user._id} className="odd:bg-neutral-50">
              <td className="wd-full-name p-2 text-nowrap">
                <FaUserCircle className="me-2 inline align-middle text-3xl text-neutral-500" />
                <span className="wd-first-name">{user.firstName}</span>{" "}
                <span className="wd-last-name">{user.lastName}</span>
              </td>
              <td className="wd-login-id p-2">{user.loginId}</td>
              <td className="wd-section p-2">{user.section}</td>
              <td className="wd-role p-2">{user.role}</td>
              <td className="wd-last-activity p-2">{user.lastActivity}</td>
              <td className="wd-total-activity p-2">{user.totalActivity}</td>
              {canManage && <td className="p-2">
                {(user.role === "STUDENT" || user.role === "USER") && <>
                  <button type="button" disabled={saving} className="mr-2 underline" onClick={() => setEditing(user)}>Edit</button>
                  <button type="button" disabled={saving} className="text-red-700 underline" onClick={() => {
                    if (window.confirm(`Delete account ${user.username}?`)) {
                      void changePeople(() => client.deleteUser(cid, user._id));
                    }
                  }}>Delete</button>
                </>}
              </td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
