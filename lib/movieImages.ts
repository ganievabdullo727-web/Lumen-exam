import { Movie } from "./types";

const images: Record<string, string> = {
  interstellar: "/backdrops/interstellar.jpg",
  inception: "/backdrops/inception.jpg",
  avatar: "/backdrops/avatar.jpg",
  dune: "/backdrops/dune.jpg",
  thebatman: "/backdrops/batman.jpg",
  batman: "/backdrops/batman.jpg",
  oppenheimer: "/backdrops/oppenheimer.jpg",
  spiderman: "/backdrops/spiderman.jpg",
  gladiator: "/backdrops/gladiator.jpg",
};

export function getMovieBackdrop(movie: Movie) {
  const name = movie.title
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  return images[name] || movie.image;
}