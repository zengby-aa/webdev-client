"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Module from "./Module";
import ModuleControlButtons from "./ModuleControlButtons";
import ModulesControls from "./ModulesControls";
import Lesson from "./Lesson";
import * as client from "../../client";
import { useModulesStore } from "../../../store/modulesStore";

export default function Modules() {
  const { cid } = useParams();
  const courseId = Array.isArray(cid) ? cid[0] : cid;
  return courseId ? <CourseModules key={courseId} courseId={courseId} /> : null;
}

function CourseModules({ courseId }: { courseId: string }) {
  const modules = useModulesStore((state) => state.modules);
  const cachedCourseId = useModulesStore((state) => state.courseId);
  const setModules = useModulesStore((state) => state.setModules);
  const addModule = useModulesStore((state) => state.addModule);
  const deleteModule = useModulesStore((state) => state.deleteModule);
  const updateModule = useModulesStore((state) => state.updateModule);
  const [moduleName, setModuleName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const modules = await client.findModulesForCourse(courseId);
        if (active) setModules(modules, courseId);
      } catch {
        if (active) setError("Unable to load modules.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [courseId, setModules]);

  async function onAddModule() {
    const name = moduleName.trim();
    if (loading || error || saving || !name) return false;
    setSaving(true);
    setSaveError("");
    try {
      const created = await client.createModuleForCourse(courseId, { name });
      addModule(created);
      setModuleName("");
      return true;
    } catch {
      setSaveError("Unable to add the module.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function changeModule(change: () => Promise<void>, failure: string) {
    if (saving) return;
    setSaving(true);
    setMutationError("");
    try {
      await change();
    } catch {
      setMutationError(failure);
    } finally {
      setSaving(false);
    }
  }

  const onRemoveModule = (moduleId: string) => changeModule(async () => {
    await client.deleteModule(moduleId);
    deleteModule(moduleId);
    setEditing((draft) => draft?.id === moduleId ? null : draft);
  }, "Unable to delete the module.");

  const onUpdateModule = (module: Pick<client.CourseModule, "_id" | "name">) =>
    changeModule(async () => {
      const saved = await client.updateModule(module);
      updateModule(saved);
      setEditing(null);
    }, "Unable to update the module.");

  return (
    <div>
      <ModulesControls
        moduleName={moduleName}
        setModuleName={setModuleName}
        addModule={onAddModule}
        saving={saving}
        unavailable={loading || Boolean(error)}
        saveError={saveError}
      />
      {loading && <p role="status">Loading modules…</p>}
      {error && <p role="alert">{error}</p>}
      {mutationError && <p role="alert">{mutationError}</p>}
      <ul id="wd-modules" className="m-0 list-none p-0">
        {!loading && !error && cachedCourseId === courseId && modules.map((module) => (
          <Module key={module._id} title={editing?.id === module._id ? (
            <input autoFocus aria-label="Module name" className="wd-module-name rounded border bg-white px-2"
              value={editing.name} disabled={saving}
              onChange={(event) => setEditing({ id: module._id, name: event.target.value })}
              onKeyDown={(event) => {
                if (event.key === "Escape") setEditing(null);
                if (event.key === "Enter" && !event.nativeEvent.isComposing && editing.name.trim()) {
                  void onUpdateModule({ _id: module._id, name: editing.name.trim() });
                }
              }}
            />
          ) : module.name} controls={
            <ModuleControlButtons
              edit={() => setEditing({ id: module._id, name: module.name })}
              remove={() => void onRemoveModule(module._id)}
              disabled={saving}
            />
          }>
            {module.lessons?.map((lesson) => (
              <Lesson key={lesson._id} title={lesson.name} />
            ))}
          </Module>
        ))}
      </ul>
    </div>
  );
}
