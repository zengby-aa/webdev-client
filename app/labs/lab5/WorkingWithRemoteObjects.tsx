"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const linkClass = "inline-block rounded bg-blue-600 px-3 py-1.5 text-white underline";
const rowClass = "flex flex-wrap items-center gap-2";
const inputClass = "min-w-0 rounded border border-gray-300 px-2 py-1";

export default function WorkingWithRemoteObjects() {
  const [assignment, setAssignment] = useState({
    id: 1,
    title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    due: "2021-10-10",
    completed: false,
    score: "0",
  });
  const [courseModule, setCourseModule] = useState({
    id: "1",
    name: "Introduction to Node.js",
    description: "Learn Express HTTP routes",
    course: "Web Development",
  });
  const ASSIGNMENT_API_URL = `${HTTP_SERVER}/lab5/assignment`;
  const MODULE_API_URL = `${HTTP_SERVER}/lab5/module`;

  return (
    <section className="space-y-3 py-4">
      <h3 className="text-xl font-bold">Working With Objects</h3>
      <h4 className="font-bold">Retrieving Objects</h4>
      <a
        id="wd-retrieve-assignments"
        className={linkClass}
        href={`${HTTP_SERVER}/lab5/assignment`}
      >
        Get Assignment
      </a>

      <h4 className="font-bold">Retrieving Properties</h4>
      <a
        id="wd-retrieve-assignment-title"
        className={linkClass}
        href={`${HTTP_SERVER}/lab5/assignment/title`}
      >
        Get Title
      </a>

      <h4 className="font-bold">Modifying Properties</h4>
      <div className={rowClass}>
        <a
          id="wd-update-assignment-title"
          className={linkClass}
          href={
            assignment.title
              ? `${ASSIGNMENT_API_URL}/title/${encodeURIComponent(assignment.title)}`
              : undefined
          }
        >
          Update Title
        </a>
        <input
          id="wd-assignment-title"
          aria-label="Assignment title"
          className={inputClass}
          value={assignment.title}
          onChange={(e) => setAssignment({ ...assignment, title: e.target.value })}
        />
      </div>
      <div className={rowClass}>
        <a
          id="wd-update-assignment-score"
          className={linkClass}
          href={assignment.score !== "" ? `${ASSIGNMENT_API_URL}/score/${encodeURIComponent(assignment.score)}` : undefined}
        >
          Update Score
        </a>
        <input
          id="wd-assignment-score"
          aria-label="Score"
          type="number"
          className={inputClass}
          value={assignment.score}
          onChange={(e) => setAssignment({ ...assignment, score: e.target.value })}
        />
      </div>
      <div className={rowClass}>
        <a
          id="wd-update-assignment-completed"
          className={linkClass}
          href={`${ASSIGNMENT_API_URL}/completed/${assignment.completed}`}
        >
          Update Completed
        </a>
        <input
          id="wd-assignment-completed"
          aria-label="Completed"
          type="checkbox"
          checked={assignment.completed}
          onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })}
        />
      </div>

      <h4 className="font-bold">Module (On Your Own)</h4>
      <div className={rowClass}>
        <a id="wd-retrieve-module" className={linkClass} href={MODULE_API_URL}>
          Get Module
        </a>
        <a id="wd-retrieve-module-name" className={linkClass} href={`${MODULE_API_URL}/name`}>
          Get Module Name
        </a>
      </div>
      <div className={rowClass}>
        <a
          id="wd-update-module-name"
          className={linkClass}
          href={courseModule.name !== "" ? `${MODULE_API_URL}/name/${encodeURIComponent(courseModule.name)}` : undefined}
        >
          Update Module Name
        </a>
        <input
          id="wd-module-name"
          aria-label="Module Name"
          type="text"
          className={inputClass}
          value={courseModule.name}
          onChange={(e) => setCourseModule({ ...courseModule, name: e.target.value })}
        />
      </div>
      <div className={rowClass}>
        <a
          id="wd-update-module-description"
          className={linkClass}
          href={courseModule.description !== "" ? `${MODULE_API_URL}/description/${encodeURIComponent(courseModule.description)}` : undefined}
        >
          Update Module Description
        </a>
        <input
          id="wd-module-description"
          aria-label="Module Description"
          type="text"
          className={inputClass}
          value={courseModule.description}
          onChange={(e) => setCourseModule({ ...courseModule, description: e.target.value })}
        />
      </div>
      <hr className="border-gray-300" />
    </section>
  );
}
