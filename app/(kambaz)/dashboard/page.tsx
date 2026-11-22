"use client";

import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import Link from "next/link";
import CourseCard from "./CourseCard";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";
import { emptyCourse, useCoursesStore, type Course } from "../store/coursesStore";

export default function Dashboard() {
  const { currentUser } = useAccountContext();
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const [course, setCourse] = useState(emptyCourse);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [catalog, setCatalog] = useState<Course[] | null>(null);
  const [loadedFor, setLoadedFor] = useState<typeof currentUser>();

  useEffect(() => {
    let active = true;
    const request = currentUser ? client.findMyCourses() : client.fetchAllCourses();
    request.then((items) => {
      if (active) {
        setCourses(items);
        setLoadedFor(currentUser);
        setError("");
      }
    }).catch(() => {
      if (active) setError("Unable to load courses.");
    });
    return () => { active = false; };
  }, [currentUser, setCourses]);

  async function changeCourse(change: () => Promise<unknown>, fallback: string) {
    setSaving(true);
    setError("");
    try {
      await change();
      try {
        setCourses(await client.findMyCourses());
        if (catalog) setCatalog(await client.fetchAllCourses());
      } catch {
        setError("Course change saved, but the list could not be refreshed.");
      }
    } catch (error) {
      setError(isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message ?? fallback
        : fallback);
    } finally {
      setSaving(false);
    }
  }

  const disabled = saving || !currentUser || loadedFor !== currentUser;
  const visibleCourses = loadedFor === currentUser ? courses : [];

  async function toggleCatalog() {
    if (catalog) {
      setCatalog(null);
      return;
    }
    try {
      setCatalog(await client.fetchAllCourses());
      setError("");
    } catch {
      setError("Unable to load available courses.");
    }
  }

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title">Dashboard</h1>
      <hr />
      <h5 className="flex flex-wrap items-center gap-2">
        New Course
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          id="wd-add-new-course-click"
          disabled={disabled || !course.name.trim()}
          onClick={() => void changeCourse(() => client.createCourse(course), "Unable to add course.")}
        >
          Add
        </button>
        <button
          type="button"
          className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
          id="wd-update-course-click"
          disabled={disabled || !course.name.trim() || !visibleCourses.some((item) => item._id === course._id)}
          onClick={() => void changeCourse(() => client.updateCourse(course), "Unable to update course.")}
        >
          Update
        </button>
      </h5>
      <input
        className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.name}
        onChange={(e) => setCourse({ ...course, name: e.target.value })}
        id="wd-course-name"
      />
      <textarea
        className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        rows={3}
        value={course.description}
        onChange={(e) =>
          setCourse({ ...course, description: e.target.value })
        }
        id="wd-course-description"
      />
      {!currentUser && <p><Link className="underline" href="/account/signin">Sign in</Link> to manage your courses.</p>}
      {error && <p role="alert">{error}</p>}
      <hr />
      <h2 id="wd-dashboard-published">Published Courses ({visibleCourses.length})</h2>
      {currentUser && <button id="wd-enrollment" type="button" disabled={disabled}
        className="my-2 rounded border px-3 py-1" onClick={() => void toggleCatalog()}>
        {catalog ? "Hide Enrollments" : "Enrollments"}
      </button>}
      {currentUser && catalog && (
        <section aria-label="Enrollments" className="mb-3">
          <ul>
            {catalog.map((item) => {
              const enrolled = visibleCourses.some((course) => course._id === item._id);
              return (
                <li key={item._id} className="my-2 flex items-center gap-3">
                  {item.name}
                  <button type="button" disabled={disabled}
                    className="rounded border px-3 py-1"
                    onClick={() => void changeCourse(
                      () => enrolled
                        ? client.unenrollFromCourse(currentUser._id, item._id)
                        : client.enrollIntoCourse(currentUser._id, item._id),
                      "Unable to change enrollment.",
                    )}>
                    {enrolled ? "Unenroll" : "Enroll"}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {visibleCourses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            onEdit={() => setCourse(c)}
            onDelete={() => void changeCourse(() => client.deleteCourse(c._id), "Unable to delete course.")}
            deletingDisabled={disabled}
          />
        ))}
      </div>
    </div>
  );
}
