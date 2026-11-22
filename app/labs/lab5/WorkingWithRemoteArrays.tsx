"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const API = HTTP_SERVER ? `${HTTP_SERVER}/lab5/todos` : undefined;
const linkClass = "inline-block rounded bg-blue-600 px-3 py-1.5 text-white underline";
const rowClass = "flex flex-wrap items-center gap-2";
const inputClass = "w-44 max-w-full rounded border border-gray-300 px-2 py-1";

export default function WorkingWithRemoteArrays() {
  const [todo, setTodo] = useState({
    id: "1",
    title: "NodeJS Assignment",
    completed: false,
    description: "Create a NodeJS server with ExpressJS",
  });
  const todoUrl = API && /^\d+$/.test(todo.id) ? `${API}/${todo.id}` : undefined;

  return (
    <section className="space-y-3 py-4">
      <h3 className="text-xl font-bold">Working with Arrays</h3>

      <h4 className="font-bold">Retrieving Arrays</h4>
      <a id="wd-retrieve-todos" className={linkClass} href={API}>
        Get Todos
      </a>

      <h4 className="font-bold">Retrieving an Item from an Array by ID</h4>
      <div className={rowClass}>
        <a id="wd-retrieve-todo-by-id" className={linkClass} href={todoUrl}>
          Get Todo by ID
        </a>
        <input
          id="wd-todo-id"
          aria-label="Todo ID"
          inputMode="numeric"
          className={inputClass}
          value={todo.id}
          onChange={(e) => setTodo({ ...todo, id: e.target.value })}
        />
      </div>

      <h4 className="font-bold">Filtering Array Items</h4>
      <a id="wd-retrieve-completed-todos" className={linkClass}
        href={API ? `${API}?completed=true` : undefined}>
        Get Completed Todos
      </a>

      <h4 className="font-bold">Creating new Items in an Array</h4>
      <a id="wd-create-todo" className={linkClass} href={API ? `${API}/create` : undefined}>
        Create Todo
      </a>

      <h4 className="font-bold">Removing from an Array</h4>
      <a id="wd-remove-todo"
        className="inline-block rounded bg-red-600 px-3 py-1.5 text-white underline"
        href={todoUrl ? `${todoUrl}/delete` : undefined}>
        Remove Todo with ID = {todo.id}
      </a>

      <h4 className="font-bold">Updating an Item in an Array</h4>
      <div className={rowClass}>
        <a id="wd-update-todo-title" className={linkClass}
          href={todoUrl && todo.title ? `${todoUrl}/title/${encodeURIComponent(todo.title)}` : undefined}>
          Update Todo
        </a>
        <input
          id="wd-todo-title"
          aria-label="Todo title"
          className={inputClass}
          value={todo.title}
          onChange={(e) => setTodo({ ...todo, title: e.target.value })}
        />
      </div>
      <div className={rowClass}>
        <a id="wd-update-todo-completed" className={linkClass}
          href={todoUrl ? `${todoUrl}/completed/${todo.completed}` : undefined}>
          Complete Todo ID = {todo.id}
        </a>
        <input
          id="wd-todo-completed"
          aria-label="Todo completed"
          type="checkbox"
          checked={todo.completed}
          onChange={(e) => setTodo({ ...todo, completed: e.target.checked })}
        />
      </div>
      <div className={rowClass}>
        <a id="wd-update-todo-description" className={linkClass}
          href={todoUrl && todo.description ? `${todoUrl}/description/${encodeURIComponent(todo.description)}` : undefined}>
          Describe Todo ID = {todo.id}
        </a>
        <input
          id="wd-todo-description"
          aria-label="Todo description"
          className={inputClass}
          value={todo.description}
          onChange={(e) => setTodo({ ...todo, description: e.target.value })}
        />
      </div>
      <hr className="border-gray-300" />
    </section>
  );
}
