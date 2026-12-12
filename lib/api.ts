import axios from "axios";
import { Movie, Hall, Session, SeatData } from "./types";

// Server components call Render directly. Browsers use a same-origin proxy.
export const api =
  typeof window === "undefined"
    ? (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/+$/, "")
    : "/api/backend";

export async function getMovies() {
  const { data } = await axios.get<Movie[]>(`${api}/movies`);
  return data;
}

export async function getMovie(id: string) {
  const { data } = await axios.get<Movie>(`${api}/movies/${id}`);
  return data;
}

export async function getHalls() {
  const { data } = await axios.get<Hall[]>(`${api}/halls`);
  return data;
}

export async function getSessions(movieId?: string) {
  const { data } = await axios.get<Session[]>(`${api}/sessions`, {
    params: { movieId },
  });

  return data;
}

export async function getSeats(id: string) {
  const { data } = await axios.get<SeatData>(
    `${api}/sessions/${id}/seats`
  );

  return data;
}