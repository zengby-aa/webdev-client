"use client";

import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { FaPencilAlt, FaPlusCircle, FaTrash } from "react-icons/fa";
import { TiDelete } from "react-icons/ti";
import * as client from "./client";

type EditableTodo = client.Todo & { editing?: boolean };

export default function WorkingWithRemoteArraysAsynchronously() {
  const [todos, setTodos] = useState<EditableTodo[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const fetchTodos = async () => {
      try {
        const result = await client.fetchTodos();
        if (active) setTodos(result);
      } catch {
        if (active) setErrorMessage("Unable to load todos.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchTodos();
    return () => {
      active = false;
    };
  }, []);

  const changeTodos = async (request: () => Promise<void>, message: string) => {
    setSaving(true);
    setErrorMessage(null);
    try {
      await request();
    } catch (error) {
      const serverMessage = isAxiosError<{ message: string }>(error)
        ? error.response?.data?.message
        : undefined;
      setErrorMessage(serverMessage ?? message);
    } finally {
      setSaving(false);
    }
  };

  const removeTodo = (todo: client.Todo) =>
    changeTodos(async () => {
      setTodos(await client.removeTodo(todo));
    }, "Unable to remove the todo.");

  const createNewTodo = () =>
    changeTodos(async () => {
      setTodos(await client.createNewTodo());
    }, "Unable to create a todo.");

  const postNewTodo = () =>
    changeTodos(async () => {
      const newTodo = await client.postNewTodo({
        title: "New Posted Todo",
        completed: false,
      });
      setTodos((current) => [...current, newTodo]);
    }, "Unable to post a todo.");

  const deleteTodo = (todo: client.Todo) =>
    changeTodos(async () => {
      await client.deleteTodo(todo);
      setTodos((current) => current.filter((t) => t.id !== todo.id));
    }, "Unable to delete the todo.");

  const editTodo = (todo: client.Todo) => {
    setTodos((current) =>
      current.map((t) => (t.id === todo.id ? { ...todo, editing: true } : t)),
    );
  };

  const updateTodo = (todo: EditableTodo) =>
    changeTodos(async () => {
      await client.updateTodo({ id: todo.id, title: todo.title, completed: todo.completed });
      setTodos((current) => current.map((t) => (t.id === todo.id ? todo : t)));
    }, "Unable to update the todo.");

  return (
    <section className="space-y-3 py-4">
      <h3 className="text-xl font-bold">Working with Arrays Asynchronously</h3>
      <button
        id="wd-create-todo-async"
        type="button"
        aria-label="Create Todo"
        disabled={loading || saving}
        onClick={createNewTodo}
        className="cursor-pointer p-1 text-green-600 disabled:opacity-50"
      >
        <FaPlusCircle aria-hidden="true" />
      </button>
      <button
        id="wd-post-todo"
        type="button"
        aria-label="Post Todo"
        disabled={loading || saving}
        onClick={postNewTodo}
        className="cursor-pointer p-1 text-blue-600 disabled:opacity-50"
      >
        <FaPlusCircle aria-hidden="true" />
      </button>
      {loading && <p role="status">Loading todos...</p>}
      {errorMessage && (
        <p id="wd-todo-error-message" role="alert" className="rounded bg-red-100 px-3 py-2 text-red-800">
          {errorMessage}
        </p>
      )}
      <ul className="space-y-2">
        {todos.map((todo) => (
          <li key={todo.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              aria-label={`Completed: ${todo.title}`}
              checked={todo.completed}
              disabled={saving}
              onChange={(e) => updateTodo({ ...todo, completed: e.target.checked })}
            />
            {todo.editing ? (
              <input
                aria-label="Todo title"
                defaultValue={todo.title}
                disabled={saving}
                className="min-w-0 rounded border border-gray-300 px-2 py-1"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.currentTarget.value.trim()) {
                    void updateTodo({ ...todo, title: e.currentTarget.value, editing: false });
                  }
                }}
              />
            ) : (
              <span className={todo.completed ? "line-through" : undefined}>{todo.title}</span>
            )}
            <button
              type="button"
              aria-label={`Edit ${todo.title}`}
              disabled={saving || todo.editing}
              onClick={() => editTodo(todo)}
              className="cursor-pointer p-1 text-blue-600 disabled:opacity-50"
            >
              <FaPencilAlt aria-hidden="true" />
            </button>
            <button
              id={`wd-remove-todo-async-${todo.id}`}
              type="button"
              aria-label={`Remove ${todo.title}`}
              disabled={saving}
              onClick={() => removeTodo(todo)}
              className="cursor-pointer p-1 text-red-600 disabled:opacity-50"
            >
              <FaTrash aria-hidden="true" />
            </button>
            <button
              id={`wd-delete-todo-${todo.id}`}
              type="button"
              aria-label={`Delete ${todo.title}`}
              disabled={saving}
              onClick={() => deleteTodo(todo)}
              className="cursor-pointer p-1 text-2xl text-red-600 disabled:opacity-50"
            >
              <TiDelete aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
