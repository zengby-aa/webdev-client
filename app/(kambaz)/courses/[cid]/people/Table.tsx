"use client";

import { useState } from "react";
import type { User } from "../../../account/users/page";
import PeopleDetails from "./Details";

export default function PeopleTable({
  users = [],
  fetchUsers = () => {},
}: {
  users?: User[];
  fetchUsers?: () => void;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const [showUserId, setShowUserId] = useState<string | null>(null);

  return (
    <div id="wd-people-table" className="overflow-x-auto">
      <table className="w-full table-fixed border-collapse border-b border-neutral-300 text-left">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="w-[36%] p-2">Name</th>
            <th className="w-[20%] p-2">Role</th>
            <th className="p-2">Email</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="odd:bg-neutral-50">
              <td className="wd-full-name p-2">
                <button type="button" onClick={() => {
                    setShowDetails(true);
                    setShowUserId(user._id);
                  }}
                  className="cursor-pointer rounded border border-neutral-500 bg-neutral-100 px-2 text-left text-blue-700 underline">
                  {user.firstName || user.lastName ? (
                    <><span className="wd-first-name">{user.firstName}</span>{" "}
                    <span className="wd-last-name">{user.lastName}</span></>
                  ) : user.username}
                </button>
              </td>
              <td className="wd-role p-2">{user.role}</td>
              <td className="wd-email break-all p-2">{user.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {showDetails && (
        <PeopleDetails key={showUserId} uid={showUserId} onClose={() => {
          setShowDetails(false);
          fetchUsers();
        }} />
      )}
    </div>
  );
}
