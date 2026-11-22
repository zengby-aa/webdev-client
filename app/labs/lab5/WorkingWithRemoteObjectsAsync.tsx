"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

const inputClass = "rounded border border-gray-300 px-2 py-1";

export default function WorkingWithRemoteObjectsAsynchronously() {
  const [assignment, setAssignment] = useState<client.Assignment | null>(null);
  const [draft, setDraft] = useState<client.Assignment | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchAssignment = async () => {
      try {
        const result = await client.fetchAssignment();
        if (active) {
          setAssignment(result);
          setDraft(result);
        }
      } catch {
        if (active) setError("Unable to load the assignment.");
      }
    };

    void fetchAssignment();
    return () => {
      active = false;
    };
  }, []);

  const updateTitle = async () => {
    if (!draft || !draft.title.trim() || saving) return;

    setSaving(true);
    setError("");
    try {
      const result = await client.updateTitle(draft.title);
      setAssignment(result);
      setDraft({ ...draft, title: result.title });
    } catch {
      setError("Unable to update the assignment title.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-3 py-4">
      <h3 className="text-xl font-bold">Working with Objects Asynchronously</h3>
      <h4 className="font-bold">Assignment</h4>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!draft && !error && <p role="status">Loading assignment...</p>}
      {draft && (
        <fieldset disabled={saving} className="flex w-full max-w-md flex-col items-start gap-2">
          <input
            aria-label="Assignment title"
            className={`w-full ${inputClass}`}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <textarea
            aria-label="Assignment description"
            className={`w-full ${inputClass}`}
            rows={3}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          />
          <input
            aria-label="Assignment due date"
            className={inputClass}
            type="date"
            value={draft.due}
            onChange={(e) => setDraft({ ...draft, due: e.target.value })}
          />
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.completed}
              onChange={(e) => setDraft({ ...draft, completed: e.target.checked })}
            />
            Completed
          </label>
          <button
            type="button"
            disabled={!draft.title.trim()}
            onClick={updateTitle}
            className="rounded bg-blue-600 px-3 py-1.5 text-white disabled:opacity-50"
          >
            {saving ? "Updating..." : "Update Title"}
          </button>
        </fieldset>
      )}
      {assignment && <pre className="whitespace-pre-wrap">{JSON.stringify(assignment, null, 2)}</pre>}
    </section>
  );
}
