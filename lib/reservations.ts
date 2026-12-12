import axios from "axios";
import { api } from "./api";
import { Ticket } from "./types";

export interface Reservation {
  id: string;
  sessionId: string;
  movie: string;
  hall: string;
  date: string;
  time: string;

  seats: {
    id: string;
    row: number;
    seat: number;
    type: Ticket["type"];
    price: number;
  }[];

  total: number;
  status: "reserved";
  createdAt: string;
}

export async function reserveTickets(
  sessionId: string,
  ticketIds: string[]
) {
  const { data } = await axios.post<Reservation>(
    `${api}/reservations`,
    {
      sessionId,
      ticketIds,
    }
  );

  return data;
}

export async function getReservations() {
  const token = localStorage.getItem("token");

  const { data } = await axios.get<Reservation[]>(
    `${api}/reservations`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return data;
}