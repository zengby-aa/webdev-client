"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function HttpClient() {
  const [welcomeOnClick, setWelcomeOnClick] = useState("");
  const [welcomeOnLoad, setWelcomeOnLoad] = useState("");
  const [loadError, setLoadError] = useState("");

  const fetchWelcomeOnClick = async () => {
    const message = await client.fetchWelcomeMessage();
    setWelcomeOnClick(message);
  };

  useEffect(() => {
    let active = true;

    const fetchWelcomeOnLoad = async () => {
      try {
        const welcome = await client.fetchWelcomeMessage();
        if (active) setWelcomeOnLoad(welcome);
      } catch (error) {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Unable to load welcome message");
        }
      }
    };

    void fetchWelcomeOnLoad();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="space-y-3 py-4">
      <h3 className="text-xl font-bold">HTTP Client</h3>
      <h4 className="font-bold">Requesting on Click</h4>
      <button
        type="button"
        onClick={fetchWelcomeOnClick}
        className="rounded bg-blue-600 px-3 py-1.5 text-white"
      >
        Fetch Welcome
      </button>
      <p>Response from server: <b>{welcomeOnClick}</b></p>
      <h4 className="font-bold">Requesting on Load</h4>
      <p>Response from server: <b>{welcomeOnLoad}</b></p>
      {loadError && <p role="alert" className="text-red-700">{loadError}</p>}
    </section>
  );
}
