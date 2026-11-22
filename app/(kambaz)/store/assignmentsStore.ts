import { create } from "zustand";
import type seed from "../database/assignments.json";

export type Assignment = (typeof seed)[number];
export type AssignmentDraft = Omit<Assignment, "_id" | "course">;

type AssignmentsStore = {
  courseId: string | null;
  assignments: Assignment[];
  setAssignments: (assignments: Assignment[], courseId: string) => void;
  addAssignment: (assignment: Assignment) => void;
  updateAssignment: (assignment: Assignment) => void;
  deleteAssignment: (id: string) => void;
};

export const useAssignmentsStore = create<AssignmentsStore>((set) => ({
  courseId: null,
  assignments: [],
  setAssignments: (assignments, courseId) => set({ assignments, courseId }),
  addAssignment: (assignment) => set((state) => state.courseId === assignment.course
    ? { assignments: [...state.assignments, assignment] }
    : state),
  updateAssignment: (assignment) => set((state) => ({
    assignments: state.assignments.map((item) => item._id === assignment._id ? assignment : item),
  })),
  deleteAssignment: (id) => set((state) => ({
    assignments: state.assignments.filter((item) => item._id !== id),
  })),
}));
