import axios from "axios";
import { api } from "./api";
import { Ticket, Movie, Session } from "./types";

export type TicketInput = Omit<Ticket, "id" | "zone" | "section">;
export type MovieInput = Omit<Movie, "id">;
export type SessionInput = Omit<Session, "id">;

function config() {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
}

// AUTH

export async function loginAdmin(username: string, password: string) {
  const { data } = await axios.post(`${api}/admin/login`, {
    username,
    password,
  });

  return data;
}

export async function getAdmin() {
  const { data } = await axios.get(`${api}/admin/me`, config());
  return data;
}

export async function logoutAdmin() {
  await axios.post(`${api}/admin/logout`, {}, config());
}

// TICKETS

export async function getTickets() {
  const { data } = await axios.get<Ticket[]>(`${api}/tickets`, config());
  return data;
}

export async function getTicket(id: string) {
  const { data } = await axios.get<Ticket>(`${api}/tickets/${id}`, config());
  return data;
}

export async function addTicket(ticket: TicketInput) {
  const { data } = await axios.post(`${api}/tickets`, ticket, config());
  return data;
}

export async function editTicket(id: string, ticket: TicketInput) {
  const { data } = await axios.patch(`${api}/tickets/${id}`, ticket, config());
  return data;
}

export async function deleteTicket(id: string) {
  await axios.delete(`${api}/tickets/${id}`, config());
}

// MOVIES

export async function addMovie(movie: MovieInput) {
  const { data } = await axios.post(`${api}/movies`, movie, config());
  return data;
}

export async function editMovie(id: string, movie: MovieInput) {
  const { data } = await axios.patch(`${api}/movies/${id}`, movie, config());
  return data;
}

export async function deleteMovie(id: string) {
  await axios.delete(`${api}/movies/${id}`, config());
}

// SESSIONS

export async function addSession(session: SessionInput) {
  const { data } = await axios.post(`${api}/sessions`, session, config());
  return data;
}

export async function editSession(id: string, session: SessionInput) {
  const { data } = await axios.patch(`${api}/sessions/${id}`, session, config());
  return data;
}

export async function deleteSession(id: string) {
  await axios.delete(`${api}/sessions/${id}`, config());
}

export function adminError(error: unknown) {
  return axios.isAxiosError(error)
    ? error.response?.data?.message || "Ошибка запроса"
    : "Произошла ошибка";
}