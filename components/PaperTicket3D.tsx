"use client";

import { useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Ticket } from "@/lib/types";

const WIDTH = 5.6;
const HEIGHT = 2.52;
const THICKNESS = 0.012;
const NOTCH = 1.1;

const colors = {
  promo: "#285943",
  standard: "#8c1721",
  vip: "#8c6937",
};

type Props = {
  ticket: Ticket;
  movie: string;
};

// Генератор случайных чисел для текстуры бумаги

function randomGenerator(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

// Реалистичная геометрия тонкой бумаги

function createPaperGeometry() {
  const geometry = new THREE.BoxGeometry(
    WIDTH,
    HEIGHT,
    THICKNESS,
    180,
    20,
    1
  );

  const positions = geometry.attributes.position;

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    let y = positions.getY(i);
    let z = positions.getZ(i);

    // Закруглённые края

    const radius = 0.09;

    const corner = Math.max(
      0,
      Math.abs(x) - (WIDTH / 2 - radius)
    );

    const cornerCut =
      radius -
      Math.sqrt(
        Math.max(0, radius * radius - corner * corner)
      );

    // Вырезы возле отрывного корешка

    const distance = Math.abs(x - NOTCH);

    const notchCut =
      distance < 0.14
        ? Math.sqrt(0.14 ** 2 - distance ** 2)
        : 0;

    const cut = Math.max(cornerCut, notchCut);

    y *= (HEIGHT / 2 - cut) / (HEIGHT / 2);

    // Естественный изгиб бумажного билета

    z +=
      Math.sin(x * 0.95) * 0.15 +
      Math.cos(x * 1.8 + y) * 0.055 +
      y * y * 0.045;

    positions.setXYZ(i, x, y, z);
  }

  positions.needsUpdate = true;

  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return geometry;
}

// Создание печати на бумаге

function createPrint(
  ticket: Ticket,
  movie: string,
  back = false
) {
  const canvas = document.createElement("canvas");

  canvas.width = 1600;
  canvas.height = 720;

  const ctx = canvas.getContext("2d")!;

  const random = randomGenerator(854);
  const color = colors[ticket.type];

  const cutX = (NOTCH / WIDTH + 0.5) * 1600;
  const perforation = back ? 1600 - cutX : cutX;

  // Натуральный цвет бумаги

  const background = ctx.createLinearGradient(
    0, 0, 1600, 720
  );

  background.addColorStop(0, "#eee4d0");
  background.addColorStop(0.5, "#faf3e5");
  background.addColorStop(1, "#e4d8c1");

  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 1600, 720);

  function text(
    value: string,
    x: number,
    y: number,
    size: number,
    fill: string,
    font = "Arial",
    weight = "normal",
    maxWidth = 1400
  ) {
    ctx.fillStyle = fill;
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillText(value, x, y, maxWidth);
  }

  function line(
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Внешняя рамка печати

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;

  ctx.strokeRect(24, 24, 1552, 672);
  ctx.strokeRect(32, 32, 1536, 656);

  if (!back) {
    // Передняя сторона билета

    ctx.fillStyle = color;
    ctx.fillRect(48, 48, cutX - 75, 135);

    text("LUMEN CINEMA", 80, 113, 48, "#fff8e9", "Georgia", "bold");

    text(
      "THE CINEMA EXPERIENCE",
      82, 155, 19, "#e8dcc5"
    );

    text("ADMISSION TICKET", 70, 242, 22, color, "Arial", "bold");

    text(
      movie.toUpperCase(),
      65, 335, 85, "#211e19",
      "Georgia", "bold", 990
    );

    text(
      ticket.type.toUpperCase() + " CLASS",
      70, 393, 28, color, "Arial", "bold"
    );

    ctx.strokeStyle = "#ad9e86";
    ctx.lineWidth = 1;

    line(70, 435, cutX - 40, 435);

    text("ROW / РЯД", 70, 490, 23, "#766c5e");
    text("SEAT / МЕСТО", 330, 490, 23, "#766c5e");
    text("PRICE / ЦЕНА", 680, 490, 23, "#766c5e");

    text(String(ticket.row), 70, 590, 92, "#211e19", "Georgia", "bold");
    text(String(ticket.seat), 330, 590, 92, "#211e19", "Georgia", "bold");

    text(
      `${ticket.price} TJS`,
      680, 575, 64, color,
      "Georgia", "bold", 380
    );

    text(
      "PREVIEW — НЕ ДЛЯ ВХОДА",
      70, 655, 19, "#766c5e"
    );

    // Отрывной корешок

    const stub = cutX + 40;

    text("LUMEN", stub, 115, 54, color, "Georgia", "bold");
    text("CINEMA", stub, 155, 22, color);

    text(ticket.type.toUpperCase(), stub, 235, 32, color, "Arial", "bold");

    text("ROW", stub, 300, 20, "#766c5e");
    text(String(ticket.row), stub, 365, 65, "#211e19", "Georgia");

    text("SEAT", stub + 175, 300, 20, "#766c5e");
    text(String(ticket.seat), stub + 175, 365, 65, "#211e19", "Georgia");

    text(`${ticket.price} TJS`, stub, 445, 40, color, "Georgia", "bold");

    // Декоративный штриховой узор

    ctx.fillStyle = "#29251e";

    for (let x = stub; x < 1510;) {
      const width = 2 + random() * 5;

      ctx.fillRect(x, 500, width, 95);

      x += width + 2 + random() * 4;
    }

    text("DEMO", stub, 650, 22, "#766c5e");
  } else {
    // Обратная сторона билета

    const left = perforation + 55;

    text("LUMEN CINEMA", left, 145, 70, color, "Georgia", "bold", 980);

    text("BEYOND THE ORDINARY.", left, 195, 25, color);

    ctx.strokeStyle = "#ad9e86";

    line(left, 230, 1510, 230);

    text("Информация о билете", left, 310, 39, "#29251e", "Georgia", "bold");

    text("Сохраняйте билет до окончания сеанса.", left, 380, 29, "#544d42");

    text("Ряд и место указаны на лицевой стороне.", left, 430, 29, "#544d42");

    text("Данный билет является предпросмотром.", left, 480, 29, "#544d42");

    text("Не является подтверждением бронирования.", left, 530, 29, "#544d42");

    text("LUMEN CINEMA © 2026", left, 650, 22, color);

    text("L.", 100, 260, 170, color, "Georgia", "bold");
    text("CINEMA", 100, 330, 35, color);
    text("PREVIEW", 100, 610, 30, color);
  }

  // Перфорация отрывного корешка

  ctx.strokeStyle = "#968975";
  ctx.lineWidth = 2;

  ctx.setLineDash([10, 8]);

  line(perforation, 0, perforation, 720);

  ctx.setLineDash([]);

  // Волокна и микротекстура настоящей бумаги

  for (let i = 0; i < 35000; i++) {
    const x = random() * 1600;
    const y = random() * 720;

    ctx.fillStyle =
      random() > 0.5
        ? "rgba(90,72,45,0.035)"
        : "rgba(255,255,255,0.08)";

    ctx.fillRect(x, y, random() * 3 + 0.5, 1);
  }

  for (let i = 0; i < 900; i++) {
    ctx.strokeStyle = "rgba(90,72,45,0.045)";
    ctx.lineWidth = 0.7;

    const x = random() * 1600;
    const y = random() * 720;

    line(x, y, x + random() * 8, y + random() * 2);
  }

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  return texture;
}

// Микрорельеф поверхности бумаги

function createPaperBump() {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  const random = randomGenerator(321);

  for (let i = 0; i < size * size; i++) {
    const value = 110 + random() * 45;

    pixels[i * 4] = value;
    pixels[i * 4 + 1] = value;
    pixels[i * 4 + 2] = value;
    pixels[i * 4 + 3] = 255;
  }

  const texture = new THREE.DataTexture(
    pixels, size, size
  );

  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 3);
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  return texture;
}

// Адаптивная камера

function CameraFit() {
  const { camera, size, invalidate } = useThree();

  useEffect(() => {
    if (camera instanceof THREE.OrthographicCamera) {
      camera.zoom = Math.min(
        size.width / 7,
        size.height / 3.8
      );

      camera.updateProjectionMatrix();
      invalidate();
    }
  }, [camera, size.width, size.height, invalidate]);

  return null;
}

// Сама 3D-модель билета

function PaperModel({ ticket, movie }: Props) {
  const [model, setModel] = useState<{
    geometry: THREE.BoxGeometry;
    materials: THREE.MeshStandardMaterial[];
  } | null>(null);

  useEffect(() => {
    const geometry = createPaperGeometry();

    const front = createPrint(ticket, movie);
    const back = createPrint(ticket, movie, true);
    const bump = createPaperBump();

    const edge = new THREE.MeshStandardMaterial({
      color: "#d4c8b0",
      roughness: 1,
      metalness: 0,
    });

    const frontMaterial = new THREE.MeshStandardMaterial({
      map: front,
      bumpMap: bump,
      bumpScale: 0.008,
      roughness: 0.98,
      metalness: 0,
    });

    const backMaterial = new THREE.MeshStandardMaterial({
      map: back,
      bumpMap: bump,
      bumpScale: 0.008,
      roughness: 0.98,
      metalness: 0,
    });

    const materials = [
      edge,
      edge,
      edge,
      edge,
      frontMaterial,
      backMaterial,
    ];

    setModel({ geometry, materials });

    return () => {
      geometry.dispose();

      front.dispose();
      back.dispose();
      bump.dispose();

      edge.dispose();
      frontMaterial.dispose();
      backMaterial.dispose();
    };
  }, [ticket, movie]);

  if (!model) return null;

  return (
    <mesh
      geometry={model.geometry}
      material={model.materials}
      rotation={[-0.12, -0.22, 0.04]}
      dispose={null}
    />
  );
}

// Главный компонент

export function Ticket3D({ ticket, movie }: Props) {
  return (
    <div
      className="lumen-ticket-3d relative h-[340px] overflow-hidden rounded-2xl border border-white/10"
      style={{
        background:
          "radial-gradient(ellipse at center, #352a20, #0b0b0b 75%)",
      }}
    >
      <div className="pointer-events-none absolute left-5 top-5 z-10 text-[10px] tracking-[0.3em] text-[#d6b583]">
        LUMEN / PAPER EDITION
      </div>

      <Canvas
        orthographic
        dpr={1}
        frameloop="demand"
        camera={{
          position: [0, 0.5, 10],
          zoom: 50,
          near: 0.1,
          far: 100,
        }}
        fallback={<p className="p-8">WebGL недоступен</p>}
      >
        <CameraFit />

        <ambientLight intensity={1.3} />

        <directionalLight
          position={[-3, 5, 5]}
          intensity={2}
          color="#fff1dd"
        />

        <directionalLight
          position={[4, -2, -5]}
          intensity={1.5}
          color="#e5d4bd"
        />

        <directionalLight
          position={[0, 2, 4]}
          intensity={0.5}
        />

        <PaperModel ticket={ticket} movie={movie} />

        <OrbitControls
          enableDamping
          enablePan={false}
          dampingFactor={0.08}
          minZoom={20}
          maxZoom={250}
          rotateSpeed={0.7}
        />
      </Canvas>

      <div className="pointer-events-none absolute bottom-4 w-full text-center text-[11px] text-neutral-500">
        Вращайте билет, чтобы увидеть обратную сторону
      </div>
    </div>
  );
}