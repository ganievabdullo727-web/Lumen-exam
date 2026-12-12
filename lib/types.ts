export interface Movie {
  id: string;
  title: string;
  genre: string;
  duration: number;
  rating: number;
  image: string;
  description: string;

  tmdbId?: number;
  releaseDate?: string;
  trailerKey?: string;
}

export interface Hall {
  id: string;
  name: string;
  rows: number;
  seatsPerRow: number;
}

export interface Session {
  id: string;
  movieId: string;
  hallId: string;
  date: string;
  time: string;
}

export interface Ticket {
  id: string;
  sessionId: string;
  row: number;
  seat: number;
  zone: string;
  section: string;
  type: "promo" | "standard" | "vip";
  price: number;
  available: boolean;
}

export interface SeatData {
  movie: Movie;
  hall: Hall;
  session: Session;
  tickets: Ticket[];
}