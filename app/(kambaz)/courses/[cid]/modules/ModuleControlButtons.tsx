import { FaPencilAlt, FaTrash } from "react-icons/fa";
import GreenCheckmark from "./GreenCheckmark";

export default function ModuleControlButtons({ edit, remove, disabled }: {
  edit: () => void;
  remove: () => void;
  disabled: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <button type="button" className="wd-edit-module text-blue-600 disabled:opacity-50"
        aria-label="Edit module" disabled={disabled} onClick={edit}>
        <FaPencilAlt />
      </button>
      <button type="button" className="wd-delete-module text-red-600 disabled:opacity-50"
        aria-label="Delete module" disabled={disabled} onClick={remove}>
        <FaTrash />
      </button>
      <GreenCheckmark />
    </div>
  );
}
