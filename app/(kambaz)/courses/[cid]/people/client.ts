import axios from "axios";
import type users from "../../../database/users.json";

export type Person = Omit<(typeof users)[number], "password">;
type Names = Pick<Person, "firstName" | "lastName">;
type NewPerson = Names & { username: string; password: string };
const api = axios.create({ withCredentials: true });
const courseUsers = (cid: string) =>
  `${process.env.NEXT_PUBLIC_HTTP_SERVER}/api/courses/${encodeURIComponent(cid)}/users`;

export async function findUsers(cid: string) {
  const { data } = await api.get<Person[]>(courseUsers(cid));
  return data;
}

export async function createUser(cid: string, user: NewPerson) {
  await api.post(courseUsers(cid), user);
}

export async function updateUser(cid: string, uid: string, names: Names) {
  await api.put(`${courseUsers(cid)}/${encodeURIComponent(uid)}`, names);
}

export async function deleteUser(cid: string, uid: string) {
  await api.delete(`${courseUsers(cid)}/${encodeURIComponent(uid)}`);
}
