import { create } from "zustand";
import type { CourseModule } from "../courses/client";

type ModulesStore = {
  courseId: string | null;
  modules: CourseModule[];
  setModules: (modules: CourseModule[], courseId: string) => void;
  addModule: (module: CourseModule) => void;
  deleteModule: (moduleId: string) => void;
  updateModule: (module: CourseModule) => void;
};

export const useModulesStore = create<ModulesStore>((set) => ({
  courseId: null,
  modules: [],
  setModules: (modules, courseId) => set({ modules, courseId }),
  deleteModule: (moduleId) => set((state) => ({
    modules: state.modules.filter((module) => module._id !== moduleId),
  })),
  updateModule: (module) => set((state) => ({
    modules: state.modules.map((item) => item._id === module._id ? module : item),
  })),
  addModule: (module) => set((state) => state.courseId === module.course
    ? { modules: [...state.modules, module] }
    : state),
}));
