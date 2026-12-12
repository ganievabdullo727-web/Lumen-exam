import axios from "axios";
import { api } from "./api";

export interface MovieDetails {
  tmdbId: number;
  title: string;
  originalTitle: string;
  description: string;
  tagline: string;
  releaseDate: string;
  duration: number;
  rating: number;
  votes: number;
  genres: string[];
  countries: string[];
  languages: string[];
  poster: string;
  backdrop: string;
  directors: string[];

  cast: {
    id: number;
    name: string;
    character: string;
    image: string;
  }[];

  gallery: string[];
  trailerKey: string;
}

export async function getMovieDetails(
  id: string,
  locale: string
): Promise<MovieDetails | null> {
  try {
    const { data } = await axios.get<MovieDetails>(
      `${api}/movie-details/${id}`,
      {
        params: {
          language: locale === "en" ? "en-US" : "ru-RU",
        },
        timeout: 25000,
      }
    );

    return data;
  } catch {
    return null;
  }
}