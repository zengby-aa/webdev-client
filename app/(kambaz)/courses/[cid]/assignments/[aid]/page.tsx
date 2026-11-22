"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState, type FormEvent } from "react";
import * as client from "../../../client";
import { useAssignmentsStore, type Assignment } from "../../../../store/assignmentsStore";

export default function AssignmentEditor({
  params,
}: {
  params: Promise<{ cid: string; aid: string }>;
}) {
  const { cid, aid } = use(params);
  return <AssignmentForm key={`${cid}/${aid}`} cid={cid} aid={aid} />;
}

function AssignmentForm({ cid, aid }: { cid: string; aid: string }) {
  const router = useRouter();
  const listUrl = `/courses/${cid}/assignments`;
  const isNew = aid === "new";
  const [assignment, setAssignment] = useState<Assignment>();
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const addAssignment = useAssignmentsStore((state) => state.addAssignment);
  const updateAssignment = useAssignmentsStore((state) => state.updateAssignment);

  useEffect(() => {
    if (isNew) return;
    let active = true;
    client.findAssignmentsForCourse(cid).then((items) => {
      if (!active) return;
      const found = items.find((item) => item._id === aid);
      setAssignment(found);
      if (!found) setError("Assignment not found.");
    }).catch(() => {
      if (active) setError("Unable to load the assignment.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [cid, aid, isNew]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const fields = new FormData(event.currentTarget);
    const draft = {
      title: String(fields.get("title")).trim(),
      description: String(fields.get("description")),
      points: Number(fields.get("points")),
      due: String(fields.get("due")),
      available: String(fields.get("available")),
    };
    setSaving(true);
    setError("");
    try {
      if (isNew) {
        const created = await client.createAssignmentForCourse(cid, draft);
        addAssignment(created);
      } else {
        const saved = await client.updateAssignment({ ...draft, _id: aid });
        updateAssignment(saved);
      }
      router.push(listUrl);
    } catch {
      setError("Unable to save the assignment.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p role="status">Loading assignment…</p>;
  if (!isNew && !assignment) return (
    <div><p role="alert">{error}</p><Link href={listUrl}>Back to Assignments</Link></div>
  );

  return (
    <form id="wd-assignments-editor" onSubmit={save}>
      <label htmlFor="wd-name">Assignment Name</label>
      <input id="wd-name" name="title" required defaultValue={assignment?.title ?? ""} />
      {!isNew && <p>Assignment id: {aid}</p>}
      <textarea
        id="wd-description"
        name="description"
        defaultValue={assignment?.description ?? ""}
        rows={8}
        className="w-full"
      /> <br />
      <table>
        <tbody>
          <tr>
            <td align="right" valign="top">
              <label htmlFor="wd-points">Points</label>
            </td>
            <td>
              <input id="wd-points" name="points" type="number" min="0" step="any" required defaultValue={assignment?.points ?? 100} />
            </td>
          </tr>
          <tr>
            <td align="right" valign="top">
              <label htmlFor="wd-due-date">Due</label>
            </td>
            <td>
              <input
                type="date"
                id="wd-due-date"
                name="due"
                defaultValue={assignment?.due ?? ""}
              />
            </td>
          </tr>
          <tr>
            <td align="right" valign="top">
              <label htmlFor="wd-available-from">Available from</label>
            </td>
            <td>
              <input
                type="date"
                id="wd-available-from"
                name="available"
                defaultValue={assignment?.available ?? ""}
              />
            </td>
          </tr>
        </tbody>
      </table>
      <br />
      {error && <p role="alert">{error}</p>}
      <Link href={listUrl} id="wd-cancel">
        Cancel
      </Link>{" "}
      <button type="submit" id="wd-save" disabled={saving}>
        Save
      </button>
    </form>
  );
}
