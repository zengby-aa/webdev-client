"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function HelloRoute() {
  const [hello, setHello] = useState<{ message?: string }>({});
  const [error, setError] = useState("");

  useEffect(() => {
    client.fetchHello().then(setHello).catch(() => {
      setError("Unable to load the Lab 5 API greeting.");
    });
  }, []);

  return (
    <section className="space-y-3 py-4">
      <h3 className="text-xl font-bold">GET /api/lab5/hello (Next.js Route Handler)</h3>
      {error && <p role="alert">{error}</p>}
      <pre>{JSON.stringify(hello, null, 2)}</pre>
      <hr />
    </section>
  );
}
