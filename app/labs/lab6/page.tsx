import Todos from "./Todos";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lab 6 — MongoDB | Kambaz",
  description: "MongoDB connection, todo operations, and user queries.",
};

export default function Lab6() {
  const server = process.env.NEXT_PUBLIC_HTTP_SERVER?.replace(/\/$/, "");

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">Lab 6 — MongoDB</h1>
      <section>
        <h2 className="text-xl font-semibold">MongoDB connection</h2>
        {server && <a className="underline" href={server + "/lab6/status"}>MongoDB connection status</a>}
      </section>
      <Todos />
      <section>
        <h2 className="text-xl font-semibold">Users queries</h2>
        <Link className="underline" href="/account/users">Open Users to search by name or role</Link>
      </section>
    </div>
  );
}
