"use client";

import { isAxiosError } from "axios";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import PeopleTable from "../../courses/[cid]/people/Table";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export type User = {
  _id: string;
  firstName: string;
  lastName: string;
  username: string;
  role: string;
  email?: string;
  loginId?: string;
  section?: string;
  lastActivity?: string;
  totalActivity?: string;
};

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);
  const { currentUser } = useAccountContext();
  const isAdmin = currentUser?.role === "ADMIN";

  const reportError = useCallback((error: unknown, message: string) => {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (status === 401 || status === 403) {
      setAccessDenied(true);
      return;
    }
    setError(message);
  }, []);

  const fetchUsers = useCallback(async () => {
    setError("");
    try {
      setUsers(await client.findAllUsers());
    } catch (error) {
      reportError(error, "Unable to load users.");
    }
  }, [reportError]);

  useEffect(() => {
    if (isAdmin) void fetchUsers();
  }, [fetchUsers, isAdmin]);

  const filterUsersByRole = async (role: string) => {
    setRole(role);
    setError("");
    try {
      if (role) setUsers(await client.findUsersByRole(role));
      else await fetchUsers();
    } catch (error) {
      reportError(error, "Unable to filter users by role.");
    }
  };

  const filterUsersByName = async (name: string) => {
    setName(name);
    setError("");
    try {
      if (name) setUsers(await client.findUsersByPartialName(name));
      else await fetchUsers();
    } catch (error) {
      reportError(error, "Unable to search users.");
    }
  };

  const createUser = async () => {
    setError("");
    try {
      const user = await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      section: "S101",
      role: "STUDENT",
      });
      setUsers((currentUsers) => [...currentUsers, user]);
    } catch (error) {
      reportError(error, "Unable to add a user.");
    }
  };

  if (!isAdmin || accessDenied) {
    return (
      <section className="rounded-md border border-neutral-300 bg-white p-4 sm:p-6">
        <h3 className="mb-3 text-2xl font-bold">Users</h3>
        <p role="status">Sign in with an administrator account to manage users.</p>
        <Link href="/account/signin" className="mt-2 inline-block text-blue-700 underline">Sign in</Link>
      </section>
    );
  }

  return (
    <div id="wd-account-users" className="rounded-md border border-neutral-300 bg-white p-4 shadow-sm sm:p-6">
      <h3 className="mb-5 text-2xl font-bold">Users</h3>
      <div className="mb-3 flex flex-wrap items-center gap-2">
      <button onClick={() => void createUser()} type="button" className="wd-add-people rounded border border-red-700 bg-red-600 px-3 py-2 text-white">
        <FaPlus aria-hidden="true" className="me-2 inline text-xs" />
        Users
      </button>
      <input aria-label="Search people" onChange={(e) => filterUsersByName(e.target.value)} value={name} placeholder="Search people" className="wd-filter-by-name w-48 max-w-full rounded border border-neutral-300 px-2 py-2" />
      <select aria-label="Filter by role" value={role} onChange={(e) => filterUsersByRole(e.target.value)} className="wd-select-role w-36 rounded border border-neutral-300 px-2 py-2">
        <option value="">All Roles</option>
        <option value="STUDENT">Students</option>
        <option value="TA">Assistants</option>
        <option value="FACULTY">Faculty</option>
        <option value="ADMIN">Administrators</option>
      </select>
      </div>
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      <PeopleTable users={users} fetchUsers={() => void fetchUsers()} />
    </div>
  );
}
