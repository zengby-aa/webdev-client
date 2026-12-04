import axios from "axios";
const axiosWithCredentials = axios.create({ withCredentials: true });
const USERS_API = "/express-api/users";
export type AccountUser = {
  _id: string;
  username: string;
  role: string;
  firstName?: string;
  lastName?: string;
  dob?: string;
  email?: string;
};
export const signin = async (credentials: { username: string; password: string }) => {
  const response = await axiosWithCredentials.post(
    `${USERS_API}/signin`,
    credentials,
  );
  return response.data;
};
export const signup = async (user: { username: string; password: string }) => {
  const response = await axiosWithCredentials.post(
    `${USERS_API}/signup`,
    user,
  );
  return response.data;
};
export const updateUser = async (user: Pick<AccountUser, "_id"> & Partial<Omit<AccountUser, "_id">>) => {
  const response = await axiosWithCredentials.put(
    `${USERS_API}/${user._id}`,
    user,
  );
  return response.data;
};
export const profile = async () => {
  const response = await axiosWithCredentials.get(
    `${USERS_API}/profile`,
    { timeout: 5000 },
  );
  return response.data;
};
export const signout = async () => {
  const response = await axiosWithCredentials.post(
    `${USERS_API}/signout`,
  );
  return response.data;
};

export const findAllUsers = async () => {
  const response = await axios.get(USERS_API);
  return response.data;
};
export const findUserById = async (id: string) => {
  const response = await axios.get(`${USERS_API}/${id}`);
  return response.data;
};
export const deleteUser = async (id: string) => {
  const response = await axiosWithCredentials.delete(`${USERS_API}/${id}`);
  return response.data;
};
export const findUsersByRole = async (role: string) => {
  const response = await axios.get(`${USERS_API}?role=${role}`);
  return response.data;
};
export const findUsersByPartialName = async (name: string) => {
  const response = await axios.get(`${USERS_API}?name=${name}`);
  return response.data;
};
export const createUser = async (user: {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  section: string;
  role: string;
}) => {
  const response = await axios.post(USERS_API, user);
  return response.data;
};
