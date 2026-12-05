"use client";

import { ReactNode, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import type { Course } from "../../store/coursesStore";
import { findCourseById } from "../client";

export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const [course, setCourse] = useState<Course | null>(null);
  const [showCourseNav, setShowCourseNav] = useState(true);
  useEffect(() => {
    if (!courseId) return;
    let active = true;
    findCourseById(courseId).then((found) => {
      if (active) setCourse(found);
    }).catch(() => {
      if (active) setCourse(null);
    });
    return () => { active = false; };
  }, [courseId]);

  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 inline cursor-pointer text-xl"
          onClick={() => setShowCourseNav(!showCourseNav)}
          title="Toggle course navigation"
        />
        <Breadcrumb course={course?._id === courseId ? course : undefined} />
      </h2>
      <hr className="my-3" />
      <div className="flex flex-col gap-4 md:flex-row">
        {showCourseNav ? (
          <div className="min-w-0 md:w-[140px] md:shrink-0">
            <CourseNavigation cid={courseId} />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
