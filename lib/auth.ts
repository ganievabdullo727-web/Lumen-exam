import axios from "axios";
import { api } from "./api";

export interface Account {
  username: string;
  role: "client" | "admin";
}

function config(key: string) {
  return {
    headers: {
      Authorization: `Bearer ${localStorage.getItem(key)}`,
    },
  };
}

export async function registerClient(
  username: string,
  password: string
) {
  const { data } = await axios.post<Account>(
    `${api}/auth/register`,
    { username, password }
  );

  return data;
}

export async function loginClient(
  username: string,
  password: string
) {
  const { data } = await axios.post<{ token: string }>(
    `${api}/auth/login`,
    { username, password }
  );

  return data;
}

export async function registerAdmin(
  username: string,
  password: string
) {
  const { data } = await axios.post<Account>(
    `${api}/admin/register`,
    { username, password },
    config("token")
  );

  return data;
}

export async function getClient() {
  const { data } = await axios.get<Account>(
    `${api}/auth/me`,
    config("clientToken")
  );

  return data;
}

export async function logoutClient() {
  await axios.post(
    `${api}/auth/logout`,
    {},
    config("clientToken")
  );
}