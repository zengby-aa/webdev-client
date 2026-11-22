import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const ASSIGNMENT_API = `${HTTP_SERVER}/lab5/assignment`;
const TODOS_API = `${HTTP_SERVER}/lab5/todos`;

export const fetchHello = async (): Promise<{ message: string }> => {
  const response = await fetch("/api/lab5/hello");
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
};

export type Todo = {
  id: number;
  title: string;
  completed: boolean;
  description?: string;
};

export type Assignment = {
  id: number;
  title: string;
  description: string;
  due: string;
  completed: boolean;
  score: number;
};

export const fetchWelcomeMessage = async () => {
  const response = await axios.get<string>(`${HTTP_SERVER}/lab5/welcome`);
  return response.data;
};

export const fetchAssignment = async () => {
  const response = await axios.get<Assignment>(ASSIGNMENT_API);
  return response.data;
};

export const updateTitle = async (title: string) => {
  const response = await axios.get<Assignment>(
    `${ASSIGNMENT_API}/title/${encodeURIComponent(title)}`,
  );
  return response.data;
};

export const fetchTodos = async () => {
  const response = await axios.get<Todo[]>(TODOS_API);
  return response.data;
};

export const removeTodo = async (todo: Pick<Todo, "id">) => {
  const response = await axios.get<Todo[]>(`${TODOS_API}/${todo.id}/delete`);
  return response.data;
};

export const createNewTodo = async () => {
  const response = await axios.get<Todo[]>(`${TODOS_API}/create`);
  return response.data;
};

export const postNewTodo = async (todo: { title: string; completed: boolean }) => {
  const response = await axios.post<Todo>(TODOS_API, todo);
  return response.data;
};

export const deleteTodo = async (todo: { id: number }) => {
  const response = await axios.delete<string>(`${TODOS_API}/${todo.id}`);
  return response.data;
};

export const updateTodo = async (todo: { id: number } & Partial<Omit<Todo, "id">>) => {
  const response = await axios.put<string>(`${TODOS_API}/${todo.id}`, todo);
  return response.data;
};
