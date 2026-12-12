"use client";

import MovieScreen from "./MovieScreen";

import { useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { SeatData, Ticket } from "@/lib/types";

const colors = {
  promo: "#32664a",
  standard: "#a31d27",
  vip: "#be9451",
};

// Текстура ткани

function createFabric() {
  const size = 64;
  const pixels = new Uint8Array(size * size * 4);

  for (let i = 0; i < size * size; i++) {
    const value = 120 + Math.floor(
      Math.sin(i * 12.9898) * 30
    );

    pixels[i * 4] = value;
    pixels[i * 4 + 1] = value;
    pixels[i * 4 + 2] = value;
    pixels[i * 4 + 3] = 255;
  }

  const texture = new THREE.DataTexture(
    pixels,
    size,
    size
  );

  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.needsUpdate = true;

  return texture;
}

// 3D-модель кресла

function Chair({
  position,
  ticket,
  selected,
  fabric,
  onSelect,
}: {
  position: [number, number, number];
  ticket?: Ticket;
  selected: boolean;
  fabric: THREE.Texture;
  onSelect: (id: string) => void;
}) {
  const color = !ticket?.available
    ? "#292929"
    : selected
    ? "#f5ddb0"
    : colors[ticket.type];

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();

        if (ticket?.available) {
          onSelect(ticket.id);
        }
      }}
    >
      {/* Металлическое основание */}

      <RoundedBox
        args={[0.65, 0.12, 0.65]}
        radius={0.04}
        position={[0, 0.08, 0]}
        smoothness={2}
      >
        <meshStandardMaterial
          color="#202020"
          metalness={0.75}
          roughness={0.35}
        />
      </RoundedBox>

      {/* Нижняя подушка */}

      <RoundedBox
        args={[0.76, 0.24, 0.77]}
        radius={0.11}
        position={[0, 0.42, -0.1]}
        smoothness={3}
      >
        <meshStandardMaterial
          color={color}
          roughness={0.9}
          bumpMap={fabric}
          bumpScale={0.025}
        />
      </RoundedBox>

      {/* Спинка */}

      <RoundedBox
        args={[0.76, 0.92, 0.24]}
        radius={0.12}
        position={[0, 0.89, 0.29]}
        rotation={[-0.12, 0, 0]}
        smoothness={3}
      >
        <meshStandardMaterial
          color={color}
          roughness={0.85}
          bumpMap={fabric}
          bumpScale={0.025}
        />
      </RoundedBox>

      {/* Подголовник */}

      <RoundedBox
        args={[0.65, 0.24, 0.27]}
        radius={0.09}
        position={[0, 1.25, 0.34]}
        smoothness={3}
      >
        <meshStandardMaterial
          color={color}
          roughness={0.85}
        />
      </RoundedBox>

      {/* Подлокотники */}

      {[-0.43, 0.43].map((x) => (
        <group key={x} position={[x, 0.59, -0.06]}>
          <RoundedBox
            args={[0.14, 0.18, 0.77]}
            radius={0.05}
            smoothness={2}
          >
            <meshStandardMaterial
              color="#191919"
              roughness={0.5}
            />
          </RoundedBox>

          <mesh position={[0, 0.1, -0.24]}
            rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.046, 0.015, 8, 16]} />

            <meshStandardMaterial
              color="#777777"
              metalness={0.7}
              roughness={0.35}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// 3D-модель кинозала

function Theatre({
  data,
  selected,
  onSelect,
}: {
  data: SeatData;
  selected: string[];
  onSelect: (id: string) => void;
}) {
  const { hall, tickets } = data;

  const fabric = useMemo(() => createFabric(), []);

  useEffect(() => {
    return () => fabric.dispose();
  }, [fabric]);

  const rows = Array.from(
    { length: hall.rows },
    (_, i) => i + 1
  );

  const seats = Array.from(
    { length: hall.seatsPerRow },
    (_, i) => i + 1
  );

  const width = hall.seatsPerRow * 1.08 + 3;
  const depth = hall.rows * 1.4;
  const screenZ = -depth / 2 - 1.5;
  const side = Math.floor(hall.seatsPerRow * 0.3);

  return (
    <>
      <color attach="background" args={["#080809"]} />

      <ambientLight intensity={1.1} />

      <directionalLight
        position={[3, 12, -8]}
        intensity={2.5}
        color="#fff1d8"
      />

      <pointLight
        position={[-6, 4, 0]}
        color="#ff3020"
        intensity={35}
        distance={18}
      />

      <pointLight
        position={[6, 5, 4]}
        color="#ffc580"
        intensity={25}
        distance={18}
      />

      {/* Пол и ступени */}

      {rows.map((row) => {
        const y = (row - 1) * 0.15;
        const z = (row - 1) * 1.4 - depth / 2 + 0.7;

        return (
          <group key={row} position={[0, y, z]}>
            <mesh position={[0, -0.15 - y / 2, 0]}>
              <boxGeometry args={[width, 0.3 + y, 1.4]} />

              <meshStandardMaterial
                color="#24191a"
                roughness={1}
              />
            </mesh>

            {/* Подсветка ступеней */}

            {[-1, 1].map((direction) => (
              <mesh
                key={direction}
                position={[direction * (width / 2 - 0.4), 0.025, -0.6]}
              >
                <boxGeometry args={[0.45, 0.025, 0.04]} />

                <meshStandardMaterial
                  color="#e9a64d"
                  emissive="#ff932c"
                  emissiveIntensity={2}
                />
              </mesh>
            ))}

            {/* Все кресла данного ряда */}

            {seats.map((seat) => {
              const ticket = tickets.find(
                (e) => e.row === row && e.seat === seat
              );

              let x =
                (seat - (hall.seatsPerRow + 1) / 2) * 1.08;

              if (seat <= side) x -= 0.65;
              if (seat > hall.seatsPerRow - side) x += 0.65;

              return (
                <Chair
                  key={seat}
                  position={[x, 0, 0]}
                  ticket={ticket}
                  fabric={fabric}
                  selected={
                    ticket ? selected.includes(ticket.id) : false
                  }
                  onSelect={onSelect}
                />
              );
            })}
          </group>
        );
      })}

      <MovieScreen
        movie={data.movie}
        width={width - 2.12}
        screenZ={screenZ}
        hallWidth={width}
        depth={depth}
      />

      {/* Красные бархатные занавесы */}

      {[-1, 1].map((direction) => (
        <group key={direction}>
          {Array.from({ length: 9 }).map((_, i) => (
            <mesh
              key={i}
              position={[
                direction * (width / 2 - 0.3 + i * 0.09),
                2.5,
                screenZ + 0.2,
              ]}
            >
              <cylinderGeometry args={[0.09, 0.13, 4.5, 12]} />

              <meshStandardMaterial
                color={i % 2 === 0 ? "#701016" : "#430509"}
                roughness={0.9}
                bumpMap={fabric}
                bumpScale={0.03}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Акустические колонки */}

      {[-1, 1].map((direction) => (
        <group
          key={direction}
          position={[
            direction * (width / 2 - 0.25),
            2.1,
            screenZ + 0.7,
          ]}
        >
          <RoundedBox
            args={[0.42, 1.2, 0.4]}
            radius={0.04}
            smoothness={2}
          >
            <meshStandardMaterial color="#121212" />
          </RoundedBox>

          {[-0.3, 0.25].map((y) => (
            <mesh key={y} position={[0, y, 0.21]}>
              <circleGeometry args={[0.14, 24]} />

              <meshStandardMaterial color="#3a3a3a" />
            </mesh>
          ))}
        </group>
      ))}

      <OrbitControls
        target={[0, 0.8, 0]}
        enableDamping
        minDistance={4}
        maxDistance={35}
        maxPolarAngle={Math.PI / 2.15}
      />
    </>
  );
}

// Компонент кинозала

export function Hall3D({
  data,
  selected,
  onSelect,
}: {
  data: SeatData;
  selected: string[];
  onSelect: (id: string) => void;
}) {
  return (
    <div className="lumen-hall-3d h-[clamp(420px,65vh,760px)] overflow-hidden rounded-3xl bg-[#080809]">
      <Canvas
        dpr={1}
        frameloop="demand"
        camera={{
          position: [8, 11, 17],
          fov: 45,
        }}
        fallback={<p className="p-8">WebGL недоступен</p>}
      >
        <Theatre
          data={data}
          selected={selected}
          onSelect={onSelect}
        />
      </Canvas>
    </div>
  );
}

// Создание текстуры билета

function TicketModel({
  ticket,
  movie,
}: {
  ticket: Ticket;
  movie: string;
}) {
  const [texture, setTexture] =
    useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");

    canvas.width = 1024;
    canvas.height = 480;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const gold = "#d6b583";
    const color = colors[ticket.type];

    ctx.fillStyle = "#121212";
    ctx.fillRect(0, 0, 1024, 480);

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 18, 480);

    ctx.fillStyle = gold;
    ctx.font = "bold 36px Arial";
    ctx.fillText("LUMEN CINEMA", 55, 65);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 52px Arial";
    ctx.fillText(movie, 55, 160, 670);

    ctx.fillStyle = gold;
    ctx.font = "28px Arial";
    ctx.fillText(ticket.type.toUpperCase(), 55, 220);

    ctx.fillStyle = "#aaaaaa";
    ctx.font = "24px Arial";
    ctx.fillText("ROW", 55, 300);
    ctx.fillText("SEAT", 235, 300);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 55px Arial";
    ctx.fillText(String(ticket.row), 55, 370);
    ctx.fillText(String(ticket.seat), 235, 370);

    ctx.fillStyle = gold;
    ctx.fillText(`${ticket.price} TJS`, 440, 370);

    ctx.strokeStyle = "#777777";
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(760, 20);
    ctx.lineTo(760, 460);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.fillRect(790, 40, 195, 400);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px Arial";
    ctx.fillText("TICKET", 830, 100);

    ctx.font = "20px Arial";
    ctx.fillText("PREVIEW", 830, 400);

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;

    setTexture(map);

    return () => map.dispose();
  }, [ticket, movie]);

  return (
    <group rotation={[-0.12, -0.18, 0.04]}>
      <RoundedBox args={[5.2, 2.44, 0.08]} radius={0.035}>
        <meshStandardMaterial
          color={colors[ticket.type]}
          metalness={0.2}
          roughness={0.6}
        />
      </RoundedBox>

      {texture && (
        <mesh position={[0, 0, 0.043]}>
          <planeGeometry args={[5.12, 2.4]} />
          <meshBasicMaterial map={texture} />
        </mesh>
      )}

      <mesh position={[0, 0, -0.043]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[5.12, 2.4]} />
        <meshStandardMaterial color="#242424" />
      </mesh>
    </group>
  );
}

export function Ticket3D({
  ticket,
  movie,
}: {
  ticket: Ticket;
  movie: string;
}) {
  return (
    <div className="lumen-ticket-3d h-[300px] overflow-hidden rounded-2xl bg-[#080809]">
      <Canvas
        frameloop="demand"
        dpr={1}
        camera={{ position: [0, 0, 8], fov: 42 }}
        fallback={<p>WebGL недоступен</p>}
      >
        <ambientLight intensity={2} />

        <directionalLight
          position={[4, 5, 7]}
          intensity={3}
        />

        <TicketModel ticket={ticket} movie={movie} />

        <OrbitControls
          enableDamping
          enablePan={false}
          minDistance={4}
          maxDistance={12}
        />
      </Canvas>
    </div>
  );
}