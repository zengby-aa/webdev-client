"use client";

import axios from "axios";
import { useState } from "react";

type Todo = { _id: string; title: string; completed: boolean; description?: string };
const api = "/express-api/lab6/todos";
const button = "rounded border px-3 py-1 disabled:opacity-50";

export default function Todos() {
  const [title, setTitle] = useState("Learn Mongoose");
  const [todos, setTodos] = useState<Todo[]>([]);
  const [completedOnly, setCompletedOnly] = useState(false);
  const [selected, setSelected] = useState<Todo | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (cause) {
      setError(axios.isAxiosError(cause) ? cause.message : "Could not load todos.");
    } finally {
      setBusy(false);
    }
  }

  async function load(onlyCompleted: boolean) {
    const { data } = await axios.get<Todo[]>(api, {
      params: onlyCompleted ? { completed: true } : {},
    });
    if (!Array.isArray(data)) throw new Error("Unexpected response");
    setTodos(data);
    setCompletedOnly(onlyCompleted);
    setSelected(null);
    setLoaded(true);
  }

  return (
    <section className="space-y-3 p-4">
      <h1 className="text-2xl font-bold">Lab 6 todos (Mongoose CRUD)</h1>
      <fieldset disabled={busy} className="space-y-3">
        <div className="flex gap-2">
          <button className={button} onClick={() => run(() => load(false))}>Find all</button>
          <button className={button} onClick={() => run(() => load(true))}>Find completed</button>
          <button className={button} disabled={!title.trim()} onClick={() => run(async () => {
            await axios.post(api, { title: title.trim() });
            await load(false);
          })}>Create</button>
        </div>
        <input aria-label="Todo title" className="rounded border px-2 py-1" value={title}
          onChange={(event) => setTitle(event.target.value)} />
        {loaded && <p role="status">Retrieved {todos.length} todos</p>}
        <ul>
          {todos.map(todo => (
            <li key={todo._id} className="flex items-center gap-3 border-b py-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={todo.completed} onChange={() => run(async () => {
                  await axios.patch(api + "/" + todo._id, { completed: !todo.completed });
                  await load(completedOnly);
                })} />
                <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
              </label>
              <button className={button} onClick={() => run(async () => {
                const { data } = await axios.get<Todo>(api + "/" + todo._id);
                setSelected(data);
              })}>By id</button>
              <button className={button} onClick={() => run(async () => {
                await axios.delete(api + "/" + todo._id);
                await load(completedOnly);
              })}>Delete</button>
            </li>
          ))}
        </ul>
      </fieldset>
      {selected && <pre>{JSON.stringify(selected, null, 2)}</pre>}
      {error && <p role="alert" className="text-red-700">Todo API: {error}</p>}
    </section>
  );
}
