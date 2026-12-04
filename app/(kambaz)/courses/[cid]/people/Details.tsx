"use client";

import { useEffect, useState } from "react";
import * as client from "../../../account/client";
import { useAccountContext } from "../../../account/AccountContext";
import type { User } from "../../../account/users/page";

export default function PeopleDetails({
  uid,
  onClose,
}: {
  uid: string | null;
  onClose: () => void;
}) {
  const [user, setUser] = useState<Partial<User>>({});
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const { currentUser, setCurrentUser } = useAccountContext();

  const fetchUser = async () => {
    if (!uid) return;
    const next = await client.findUserById(uid);
    setUser(next ?? {});
    setName(`${next?.firstName ?? ""} ${next?.lastName ?? ""}`.trim());
  };
  useEffect(() => { if (uid) void fetchUser(); }, [uid]);
  if (!uid) return null;

  const loginId = user.loginId === user.username && /^newuser\d+$/.test(user.loginId ?? "")
    ? undefined
    : user.loginId;

  const saveUser = async () => {
    const [firstName, ...rest] = name.trim().split(/\s+/);
    const lastName = rest.join(" ");
    const savedUser = await client.updateUser({
      _id: uid,
      firstName,
      lastName,
    });
    setUser(savedUser);
    if (currentUser?._id === uid) setCurrentUser(savedUser);
    setEditing(false);
    onClose();
  };

  const removeUser = async () => {
    await client.deleteUser(uid);
    onClose();
  };

  return (
    <section className="wd-people-details mt-3 rounded border border-neutral-300 bg-white p-4">
      <div className="mb-4 text-xl text-red-700">
        {!editing && (
          <button type="button" onClick={() => setEditing(true)} className="wd-name text-left">
            {user.firstName} {user.lastName}
          </button>
        )}
        {editing && (
          <input aria-label="Name" onChange={(e) => setName(e.target.value)} value={name} className="wd-edit-name w-full max-w-80 rounded border border-neutral-300 px-2 py-1 text-base text-neutral-950"
            onKeyDown={(e) => {
              if (e.key === "Enter") void saveUser();
            }}
          />
        )}
      </div>
      <p><b>Roles:</b> <span className="wd-roles">{user.role}</span></p>
      <p className="mt-4">
        <b>Login ID:</b> <span className="wd-login-id">{loginId || "—"}</span>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {editing ? (
          <button onClick={() => void saveUser()} type="button" className="wd-save rounded border border-green-800 bg-green-600 px-3 py-1.5 text-white">Save</button>
        ) : (
          <button onClick={() => setEditing(true)} type="button" className="wd-edit rounded bg-amber-400 px-3 py-1.5">Edit</button>
        )}
      <button onClick={() => void removeUser()} type="button" className="wd-delete rounded border border-red-800 bg-red-600 px-3 py-1.5 text-white">
        Delete
      </button>
      <button onClick={onClose} type="button" className="wd-cancel rounded border border-neutral-500 bg-neutral-200 px-3 py-1.5">
        Cancel
      </button>
      </div>
    </section>
  );
}
