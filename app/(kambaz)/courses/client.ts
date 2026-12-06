import axios from "axios";
import type { Assignment, AssignmentDraft } from "../store/assignmentsStore";
import type { Course } from "../store/coursesStore";
import type modulesData from "../database/modules.json";

export type CourseModule = (typeof modulesData)[number];
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const ASSIGNMENTS_API = `${HTTP_SERVER}/api/assignments`;

export const findAssignmentsForCourse = async (courseId: string) => {
  const { data } = await axios.get<Assignment[]>(`${COURSES_API}/${encodeURIComponent(courseId)}/assignments`);
  return data;
};

export const createAssignmentForCourse = async (courseId: string, assignment: AssignmentDraft) => {
  const { data } = await axios.post<Assignment>(`${COURSES_API}/${encodeURIComponent(courseId)}/assignments`, assignment);
  return data;
};

export const updateAssignment = async (assignment: AssignmentDraft & { _id: string }) => {
  const { data } = await axios.put<Assignment>(`${ASSIGNMENTS_API}/${encodeURIComponent(assignment._id)}`, assignment);
  return data;
};

export const deleteAssignment = async (assignmentId: string) => {
  const { data } = await axios.delete(`${ASSIGNMENTS_API}/${encodeURIComponent(assignmentId)}`);
  return data;
};
const MODULES_API = `${HTTP_SERVER}/api/modules`;

export const deleteModule = async (moduleId: string) => {
  const response = await axios.delete(`${MODULES_API}/${encodeURIComponent(moduleId)}`);
  return response.data;
};

export const updateModule = async (module: Pick<CourseModule, "_id" | "name">) => {
  const { data } = await axios.put<CourseModule>(
    `${MODULES_API}/${encodeURIComponent(module._id)}`,
    module,
  );
  return data;
};
const USERS_API = "/express-api/users";
const SESSION_COURSES_API = "/express-api/courses";

export const enrollIntoCourse = async (uid: string, cid: string) => {
  await axiosWithCredentials.post(`${USERS_API}/${encodeURIComponent(uid)}/courses/${encodeURIComponent(cid)}`);
};

export const unenrollFromCourse = async (uid: string, cid: string) => {
  await axiosWithCredentials.delete(`${USERS_API}/${encodeURIComponent(uid)}/courses/${encodeURIComponent(cid)}`);
};

export const findModulesForCourse = async (courseId: string) => {
  const response = await axios.get<CourseModule[]>(
    `${COURSES_API}/${encodeURIComponent(courseId)}/modules`,
  );
  return response.data;
};

export const createModuleForCourse = async (courseId: string, module: { name: string }) => {
  const response = await axios.post<CourseModule>(
    `${COURSES_API}/${encodeURIComponent(courseId)}/modules`,
    module,
  );
  return response.data;
};
export const fetchAllCourses = async () => {
  const { data } = await axiosWithCredentials.get<Course[]>(SESSION_COURSES_API);
  return data;
};
export const findCourseById = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get<Course | null>(`${SESSION_COURSES_API}/${encodeURIComponent(courseId)}`);
  return data;
};
export const findMyCourses = async () => {
  const { data } = await axiosWithCredentials.get<Course[]>(`${USERS_API}/current/courses`);
  return data;
};

export const createCourse = async (course: unknown) => {
  const { data } = await axiosWithCredentials.post<Course>(
    SESSION_COURSES_API,
    course,
  );
  return data;
};

export const deleteCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.delete(`${SESSION_COURSES_API}/${encodeURIComponent(courseId)}`);
  return data;
};

export const updateCourse = async (course: Course) => {
  const { data } = await axiosWithCredentials.put<Course>(
    `${SESSION_COURSES_API}/${encodeURIComponent(course._id)}`,
    course,
  );
  return data;
};
