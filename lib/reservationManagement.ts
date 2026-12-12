import axios from "axios";
import { api } from "./api";
import { Ticket } from "./types";

export interface ManagedReservation {
  id: string;
  sessionId: string;
  movie: string;
  hall: string;
  date: string;
  time: string;
  createdAt?: string;
  total: number;
  seats: Ticket[];
}

interface ReservationDetails {
  reservation: ManagedReservation;
  tickets: Ticket[];
}

function config() {
  return {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  };
}

const url = `${api}/reservation-management`;

export async function getManagedReservations() {
  const { data } = await axios.get<ManagedReservation[]>(
    url,
    config()
  );

  return data;
}

export async function getManagedReservation(
  id: string
) {
  const { data } = await axios.get<ReservationDetails>(
    `${url}/${id}`,
    config()
  );

  return data;
}

export async function editReservation(
  id: string,
  ticketIds: string[]
) {
  const { data } = await axios.patch<ManagedReservation>(
    `${url}/${id}`,
    { ticketIds },
    config()
  );

  return data;
}

export async function deleteReservation(
  id: string
) {
  await axios.delete(`${url}/${id}`, config());
}