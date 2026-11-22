"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { FaPlus, FaSearch } from "react-icons/fa";
import AssignmentItem from "./AssignmentItem";
import * as client from "../../client";
import { useAssignmentsStore } from "../../../store/assignmentsStore";

export default function Assignments({
  params,
}: {
  params: Promise<{ cid: string }>;
}) {
  const { cid } = use(params);
  return <CourseAssignments key={cid} cid={cid} />;
}

function CourseAssignments({ cid }: { cid: string }) {
  const assignments = useAssignmentsStore((state) => state.assignments);
  const cachedCourseId = useAssignmentsStore((state) => state.courseId);
  const setAssignments = useAssignmentsStore((state) => state.setAssignments);
  const deleteAssignment = useAssignmentsStore((state) => state.deleteAssignment);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    client.findAssignmentsForCourse(cid).then((items) => {
      if (active) setAssignments(items, cid);
    }).catch(() => {
      if (active) setError("Unable to load assignments.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [cid, setAssignments]);

  const onDeleteAssignment = async (assignmentId: string) => {
    setDeleting(true);
    setError("");
    try {
      await client.deleteAssignment(assignmentId);
      deleteAssignment(assignmentId);
    } catch {
      setError("Unable to delete the assignment.");
    } finally {
      setDeleting(false);
    }
  };
  return (
    <div id="wd-assignments">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            placeholder="Search for Assignments"
            id="wd-search-assignment"
            className="rounded border py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        <div className="flex gap-2">
          <button
            id="wd-add-assignment-group"
            type="button"
            className="inline-flex items-center gap-1 rounded border px-3 py-1.5 text-sm"
          >
            <FaPlus /> Group
          </button>
          <Link
            id="wd-add-assignment"
            href={`/courses/${cid}/assignments/new`}
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Assignment
          </Link>
        </div>
      </div>
      <h3
        id="wd-assignments-title"
        className="mb-3 flex items-center justify-between rounded bg-neutral-200 p-3 text-lg"
      >
        <span>ASSIGNMENTS 40% of Total</span>
        <Link
          href={`/courses/${cid}/assignments/new`}
          aria-label="Add assignment"
          className="inline-flex items-center rounded border bg-white px-2 py-0.5 text-sm"
        >
          <FaPlus />
        </Link>
      </h3>
      {loading && <p role="status">Loading assignments…</p>}
      {error && <p role="alert">{error}</p>}
      <ul id="wd-assignment-list" className="m-0 list-none p-0">
        {!loading && cachedCourseId === cid && assignments.map((assignment) => (
          <AssignmentItem
            key={assignment._id}
            cid={cid}
            aid={assignment._id}
            title={assignment.title}
            onDelete={() => void onDeleteAssignment(assignment._id)}
            deleting={deleting}
            details={`Multiple Modules | Not available until ${assignment.available} | Due ${assignment.due} | ${assignment.points} pts`}
          />
        ))}
      </ul>
    </div>
  );
}
