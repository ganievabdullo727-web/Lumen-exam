"use client";

import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

import { Movie } from "@/lib/types";
import { getMovieBackdrop } from "@/lib/movieImages";

interface Props {
  movie: Movie;
  width: number;
  screenZ: number;
  hallWidth?: number;
  depth?: number;
}

export default function MovieScreen({
  movie,
  width,
  screenZ,
  hallWidth = width + 2.12,
  depth = -2 * (screenZ + 1.5),
}: Props) {
  const src = getMovieBackdrop(movie);

  const [texture, setTexture] =
    useState<THREE.CanvasTexture | null>(null);

  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const canvas = document.createElement("canvas");

    canvas.width = 1600;
    canvas.height = Math.round(1600 * 3.45 / width);

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let active = true;

    const map = new THREE.CanvasTexture(canvas);

    map.colorSpace = THREE.SRGBColorSpace;

    function drawTitle() {
      if (!ctx) return;

      const gradient = ctx.createLinearGradient(
        0, 0, 1600, canvas.height
      );

      gradient.addColorStop(0, "#080808");
      gradient.addColorStop(1, "#501015");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.textAlign = "center";
      ctx.fillStyle = "#d6b583";
      ctx.font = "26px Arial";
      ctx.fillText("LUMEN CINEMA", 800, canvas.height * 0.25);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 100px Georgia";

      ctx.fillText(
        movie.title.toUpperCase(),
        800,
        canvas.height * 0.58,
        1450
      );

      map.needsUpdate = true;

      invalidate();
    }

    drawTitle();

    setTexture(map);

    const image = new Image();

    image.crossOrigin = "anonymous";

    image.onload = () => {
      if (!active) return;

      const scale = Math.max(
        canvas.width / image.width,
        canvas.height / image.height
      );

      const w = image.width * scale;
      const h = image.height * scale;

      ctx.drawImage(
        image,
        (canvas.width - w) / 2,
        (canvas.height - h) / 2,
        w,
        h
      );

      map.needsUpdate = true;

      invalidate();
    };

    image.onerror = () => {
      if (!active) return;

      console.error("Movie image not found:", src);
    };

    image.src = src;

    return () => {
      active = false;
      image.onload = null;
      image.onerror = null;
      map.dispose();
    };
  }, [src, movie.title, width, invalidate]);

  return (
    <group>

      {/* Передняя стена */}

      <mesh position={[0, 2.3, screenZ - 0.6]}>
        <boxGeometry args={[hallWidth + 0.5, 4.9, 0.4]} />

        <meshStandardMaterial
          color="#1c1515"
          roughness={0.95}
        />
      </mesh>

      {/* Акустические панели */}

      {Array.from({ length: 30 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            (i - 14.5) * (hallWidth / 30),
            2.3,
            screenZ - 0.35,
          ]}
        >
          <boxGeometry args={[0.14, 4.7, 0.1]} />

          <meshStandardMaterial color="#312324" />
        </mesh>
      ))}

      {/* Рама */}

      <mesh position={[0, 2.35, screenZ]}>
        <boxGeometry args={[width + 0.3, 3.75, 0.24]} />
        <meshStandardMaterial color="#101010" />
      </mesh>

      {/* Экран расположен перед рамой */}

      <mesh position={[0, 2.35, screenZ + 0.25]}>
        <planeGeometry args={[width, 3.45]} />

        {texture ? (
          <meshBasicMaterial
            key="movie-image"
            map={texture}
            toneMapped={false}
          />
        ) : (
          <meshBasicMaterial
            key="loading"
            color="#101010"
          />
        )}

      </mesh>

      {/* Золотистая подсветка */}

      {[-1, 1].map((direction) => (
        <mesh
          key={direction}
          position={[
            0,
            2.35 + direction * 1.84,
            screenZ + 0.18,
          ]}
        >
          <boxGeometry args={[width + 0.2, 0.035, 0.04]} />

          <meshStandardMaterial
            color="#d6b583"
            emissive="#e5a64a"
            emissiveIntensity={2}
          />
        </mesh>
      ))}

      {/* Боковые стены */}

      {[-1, 1].map((direction) => (
        <group key={direction}>
          <mesh
            position={[
              direction * (hallWidth / 2 + 0.1),
              0.15,
              -0.75,
            ]}
          >
            <boxGeometry args={[0.2, 0.65, depth + 1.5]} />

            <meshStandardMaterial color="#351418" />
          </mesh>

          <mesh
            position={[
              direction * (hallWidth / 2 + 0.1),
              0.49,
              -0.75,
            ]}
          >
            <boxGeometry args={[0.04, 0.03, depth + 1.5]} />

            <meshStandardMaterial
              emissive="#d6b583"
              emissiveIntensity={2}
            />
          </mesh>
        </group>
      ))}

      <pointLight
        position={[0, 2.6, screenZ + 2]}
        color="#fff0db"
        intensity={14}
        distance={9}
      />

    </group>
  );
}