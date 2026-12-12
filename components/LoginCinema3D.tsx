"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Canvas,
  useFrame,
  useThree,
} from "@react-three/fiber";

import {
  Instances,
  Instance,
} from "@react-three/drei";

import * as THREE from "three";

import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Vector = [number, number, number];

const chairs: Vector[] = Array.from(
  { length: 5 },
  (_, row) =>
    Array.from({ length: 9 }, (_, seat): Vector => [
      (seat - 4) * 0.98 +
        (seat < 3 ? -0.38 : seat > 5 ? 0.38 : 0),

      row * 0.23,

      -2.7 + row * 1.5,
    ])
).flat();

// =====================================
// ТЕКСТУРА ТКАНИ
// =====================================

function createFabric() {
  const size = 256;

  const pixels = new Uint8Array(
    size * size * 4
  );

  let seed = 271;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      seed = (seed * 16807) % 2147483647;

      const noise = seed / 2147483647;

      const weave =
        Math.sin(x * 2.1) *
        Math.sin(y * 2.1);

      const value = 128 + noise * 35 + weave * 18;

      const i = (y * size + x) * 4;

      pixels[i] = value;
      pixels[i + 1] = value;
      pixels[i + 2] = value;
      pixels[i + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(
    pixels,
    size,
    size
  );

  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);

  texture.generateMipmaps = true;

  texture.minFilter =
    THREE.LinearMipmapLinearFilter;

  texture.magFilter = THREE.LinearFilter;

  texture.needsUpdate = true;

  return texture;
}

// =====================================
// ОБЪЁМНЫЕ ЭЛЕМЕНТЫ ИНТЕРЬЕРА
// =====================================

function Box({
  size,
  position,
  color,
  glow,
  metalness = 0,
  fabric,
}: {
  size: Vector;
  position: Vector;
  color: string;
  glow?: string;
  metalness?: number;
  fabric?: THREE.Texture;
}) {
  return (
    <mesh position={position} receiveShadow>
      <boxGeometry args={size} />

      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={fabric ? 1 : 0.8}
        bumpMap={fabric}
        bumpScale={fabric ? 0.025 : 0}
        emissive={glow || "#000000"}
        emissiveIntensity={glow ? 1.6 : 0}
      />
    </mesh>
  );
}

// =====================================
// ДЕТАЛИ КРЕСЕЛ
// =====================================

function ChairPart({
  size,
  offset,
  color,
  radius,
  fabric,
  metalness = 0,
  rotation = [0, 0, 0],
}: {
  size: Vector;
  offset: Vector;
  color: string;
  radius: number;
  fabric?: THREE.Texture;
  metalness?: number;
  rotation?: Vector;
}) {
  const [w, h, d] = size;

  const geometry = useMemo(
    () => new RoundedBoxGeometry(
      w, h, d, 3, radius
    ),
    [w, h, d, radius]
  );

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  return (
    <Instances
      limit={chairs.length}
      range={chairs.length}
      geometry={geometry}
      castShadow
      receiveShadow
    >
      <meshPhysicalMaterial
        color={color}
        metalness={metalness}
        roughness={fabric ? 0.92 : 0.55}
        bumpMap={fabric}
        bumpScale={fabric ? 0.019 : 0}
        sheen={fabric ? 1 : 0}
        sheenColor="#a84646"
        sheenRoughness={0.8}
        clearcoat={fabric ? 0 : 0.12}
      />

      {chairs.map(([x, y, z], index) => (
        <Instance
          key={index}
          position={[
            x + offset[0],
            y + offset[1],
            z + offset[2],
          ]}
          rotation={rotation}
        />
      ))}
    </Instances>
  );
}

// =====================================
// БАРХАТНЫЕ КРЕСЛА
// =====================================

function CinemaChairs({
  fabric,
}: {
  fabric: THREE.Texture;
}) {
  return (
    <group>

      {/* Основания */}

      <ChairPart
        size={[0.65, 0.1, 0.72]}
        offset={[0, 0.06, 0]}
        radius={0.035}
        color="#161616"
        metalness={0.7}
      />

      <ChairPart
        size={[0.24, 0.4, 0.3]}
        offset={[0, 0.25, 0.1]}
        radius={0.04}
        color="#202020"
        metalness={0.65}
      />

      {/* Сиденья */}

      <ChairPart
        size={[0.77, 0.25, 0.8]}
        offset={[0, 0.43, -0.12]}
        radius={0.12}
        color="#681016"
        fabric={fabric}
      />

      {/* Основная спинка */}

      <ChairPart
        size={[0.78, 0.98, 0.27]}
        offset={[0, 0.95, 0.29]}
        radius={0.13}
        rotation={[-0.11, 0, 0]}
        color="#79141d"
        fabric={fabric}
      />

      {/* Задняя мягкая панель */}

      <ChairPart
        size={[0.65, 0.71, 0.09]}
        offset={[0, 0.93, 0.43]}
        radius={0.04}
        rotation={[-0.11, 0, 0]}
        color="#591016"
        fabric={fabric}
      />

      {/* Подголовники */}

      <ChairPart
        size={[0.71, 0.27, 0.3]}
        offset={[0, 1.37, 0.33]}
        radius={0.12}
        color="#8b1922"
        fabric={fabric}
      />

      {/* Швы обивки */}

      {[-0.27, 0.27].map((x) => (
        <ChairPart
          key={x}
          size={[0.018, 0.58, 0.018]}
          offset={[x, 0.91, 0.49]}
          rotation={[-0.11, 0, 0]}
          radius={0.008}
          color="#a12a30"
        />
      ))}

      {/* Подлокотники */}

      {[-0.43, 0.43].map((x) => (
        <group key={x}>

          <ChairPart
            size={[0.15, 0.16, 0.78]}
            offset={[x, 0.67, -0.06]}
            radius={0.065}
            color="#1b1919"
          />

          <ChairPart
            size={[0.09, 0.39, 0.14]}
            offset={[x, 0.4, 0.18]}
            radius={0.03}
            color="#282828"
            metalness={0.65}
          />

        </group>
      ))}

    </group>
  );
}

// =====================================
// КИНОЭКРАН
// =====================================

function CinemaScreen() {
  const [texture, setTexture] =
    useState<THREE.CanvasTexture | null>(null);

  const invalidate = useThree(
    (state) => state.invalidate
  );

  useEffect(() => {
    const canvas = document.createElement("canvas");

    canvas.width = 1600;
    canvas.height = 680;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const gradient = ctx.createRadialGradient(
      800, 310, 60,
      800, 310, 930
    );

    gradient.addColorStop(0, "#f5e7cc");
    gradient.addColorStop(0.6, "#e2d2b6");
    gradient.addColorStop(1, "#9e907c");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1600, 680);

    // Мелкая текстура проекционного экрана

    for (let y = 0; y < 680; y += 3) {
      ctx.fillStyle = "rgba(0,0,0,0.015)";
      ctx.fillRect(0, y, 1600, 1);
    }

    ctx.textAlign = "center";

    ctx.fillStyle = "#30251c";
    ctx.font = "36px Arial";

    ctx.fillText(
      "T H E   A R T   O F",
      800,
      185
    );

    ctx.font = "bold 210px Georgia";

    ctx.fillText(
      "CINEMA.",
      800,
      400,
      1480
    );

    ctx.fillStyle = "#71604c";
    ctx.font = "italic 43px Georgia";

    ctx.fillText(
      "Beyond the ordinary.",
      800,
      490
    );

    const map = new THREE.CanvasTexture(canvas);

    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;

    setTexture(map);

    invalidate();

    return () => map.dispose();
  }, [invalidate]);

  return (
    <group position={[0, 3.35, -5.7]}>

      <Box
        size={[9.6, 4.25, 0.25]}
        position={[0, 0, 0]}
        color="#101010"
        metalness={0.35}
      />

      <mesh position={[0, 0, 0.15]}>
        <planeGeometry args={[9.3, 3.95]} />

        <meshBasicMaterial
          key={texture ? "ready" : "loading"}
          map={texture}
          color={texture ? "#ffffff" : "#211a13"}
          toneMapped={false}
        />
      </mesh>

      {[-1, 1].map((direction) => (
        <Box
          key={direction}
          size={[9.6, 0.035, 0.045]}
          position={[0, direction * 2.08, 0.16]}
          color="#d6b583"
          glow="#b58b4a"
        />
      ))}

    </group>
  );
}

// =====================================
// АРХИТЕКТУРА КИНОТЕАТРА
// =====================================

function Architecture({
  fabric,
}: {
  fabric: THREE.Texture;
}) {
  return (
    <group>

      {/* Основной пол */}

      <Box
        size={[12.5, 0.4, 19]}
        position={[0, -0.5, 2.8]}
        color="#201719"
        fabric={fabric}
      />

      {/* Передняя стена */}

      <Box
        size={[12.5, 7, 0.4]}
        position={[0, 3.2, -6.1]}
        color="#21191a"
      />

      {/* Потолок */}

      <Box
        size={[12.5, 0.24, 19]}
        position={[0, 6.8, 2.8]}
        color="#151313"
      />

      {/* Ступени */}

      {Array.from({ length: 5 }).map((_, row) => {
        const y = row * 0.23;
        const z = -2.7 + row * 1.5;

        return (
          <group key={row}>

            <Box
              size={[12, 0.3 + y, 1.5]}
              position={[
                0,
                y - (0.3 + y) / 2,
                z,
              ]}
              color="#392026"
              fabric={fabric}
            />

            {[-5.55, -1.65, 1.65, 5.55].map((x) => (
              <Box
                key={x}
                size={[0.35, 0.025, 0.04]}
                position={[x, y + 0.025, z - 0.72]}
                color="#e7c68c"
                glow="#d8a14e"
              />
            ))}

          </group>
        );
      })}

      {/* Задняя площадка */}

      <Box
        size={[12, 1.22, 8]}
        position={[0, 0.31, 8.05]}
        color="#302022"
        fabric={fabric}
      />

      {/* Сцена */}

      <Box
        size={[12, 0.3, 2.4]}
        position={[0, -0.15, -4.65]}
        color="#201719"
      />

      {/* Боковые стены */}

      {[-1, 1].map((direction) => (
        <group key={direction}>

          <Box
            size={[0.35, 7, 19]}
            position={[direction * 6.1, 3.2, 2.8]}
            color="#35161a"
          />

          {/* Акустические панели */}

          {Array.from({ length: 9 }).map((_, i) => (
            <group key={i}>

              <Box
                size={[0.12, 4.2, 1.45]}
                position={[
                  direction * 5.87,
                  3.2,
                  -4.6 + i * 1.8,
                ]}
                color="#2c2021"
                fabric={fabric}
              />

              <Box
                size={[0.15, 4.3, 0.035]}
                position={[
                  direction * 5.8,
                  3.2,
                  -5.35 + i * 1.8,
                ]}
                color="#805b38"
                metalness={0.6}
              />

            </group>
          ))}

          {/* Золотые светильники */}

          {Array.from({ length: 5 }).map((_, i) => (
            <group
              key={i}
              position={[
                direction * 5.72,
                3.5,
                -3.5 + i * 3.1,
              ]}
            >

              <Box
                size={[0.16, 0.85, 0.22]}
                position={[0, 0, 0]}
                color="#af8148"
                metalness={0.7}
              />

              <Box
                size={[0.19, 0.55, 0.14]}
                position={[0, 0, 0]}
                color="#ffe2b0"
                glow="#e9b571"
              />

            </group>
          ))}

          {/* Световая линия */}

          <Box
            size={[0.055, 0.035, 18]}
            position={[
              direction * 5.8,
              1.15,
              2.5,
            ]}
            color="#d6b583"
            glow="#dba04a"
          />

        </group>
      ))}

      {/* Потолочные световые линии */}

      {[-3.8, 3.8].map((x) => (
        <group key={x}>

          <Box
            size={[0.22, 0.12, 17]}
            position={[x, 6.55, 2.4]}
            color="#34271f"
          />

          <Box
            size={[0.055, 0.04, 16.8]}
            position={[x, 6.47, 2.4]}
            color="#e8c68e"
            glow="#c59150"
          />

        </group>
      ))}

      {/* Акустические колонки */}

      {[-5.25, 5.25].map((x) => (
        <group
          key={x}
          position={[x, 2.8, -5.05]}
        >

          <Box
            size={[0.52, 1.7, 0.42]}
            position={[0, 0, 0]}
            color="#111111"
          />

          {[-0.48, 0, 0.48].map((y) => (
            <mesh key={y} position={[0, y, 0.22]}>
              <circleGeometry args={[0.17, 32]} />

              <meshStandardMaterial
                color="#333333"
                roughness={0.95}
              />
            </mesh>
          ))}

        </group>
      ))}

    </group>
  );
}

// =====================================
// ЗАНАВЕСЫ И АНИМАЦИЯ КАМЕРЫ
// =====================================

function CinematicEntrance({
  fabric,
}: {
  fabric: THREE.Texture;
}) {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);

  const progress = useRef(0);

  const { camera, size, invalidate } = useThree();

  const geometry = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(
      5.5,
      5.8,
      140,
      40
    );

    const position = geometry.attributes.position;

    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);

      const fold =
        Math.sin(x * 13 + y * 0.25) * 0.19;

      const detail =
        Math.cos(x * 26 + y * 0.55) * 0.045;

      position.setZ(i, fold + detail);
    }

    geometry.computeVertexNormals();

    return geometry;
  }, []);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useLayoutEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      const aspect =
        size.width / Math.max(size.height, 1);

      camera.fov = Math.min(
        80,
        Math.max(
          44,
          THREE.MathUtils.radToDeg(
            2 * Math.atan(
              Math.tan(
                THREE.MathUtils.degToRad(55 / 2)
              ) / aspect
            )
          )
        )
      );

      camera.updateProjectionMatrix();
    }

    invalidate();
  }, [camera, size.width, size.height, invalidate]);

  useEffect(() => {
    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      progress.current = 1;
    }

    invalidate();
  }, [invalidate]);

  useFrame((state, delta) => {
    progress.current = Math.min(
      1,
      progress.current + Math.min(delta, 0.05) / 3.8
    );

    const p = progress.current;

    const smooth = 1 - Math.pow(1 - p, 3);

    // Плавное открытие занавесов

    if (left.current) {
      left.current.position.x =
        -2.7 - smooth * 2.25;

      left.current.scale.x =
        1 - smooth * 0.64;
    }

    if (right.current) {
      right.current.position.x =
        2.7 + smooth * 2.25;

      right.current.scale.x =
        1 - smooth * 0.64;
    }

    // Движение камеры вперёд

    state.camera.position.set(
      0.35 * (1 - smooth),
      4.65 - smooth * 0.45,
      11.8 - smooth * 1.5
    );

    state.camera.lookAt(0, 2.75, -3.6);

    if (p < 1) {
      state.invalidate();
    }
  });

  return (
    <>
      {[-1, 1].map((direction) => (
        <group
          key={direction}
          ref={direction === -1 ? left : right}
          position={[
            direction * 2.7,
            3.05,
            -5.1,
          ]}
        >
          <mesh geometry={geometry} castShadow>
            <meshPhysicalMaterial
              color="#650b13"
              roughness={0.92}
              sheen={1}
              sheenColor="#c04444"
              sheenRoughness={0.85}
              bumpMap={fabric}
              bumpScale={0.025}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      <Box
        size={[11.4, 0.09, 0.13]}
        position={[0, 5.98, -5.1]}
        color="#ad8953"
        metalness={0.7}
      />
    </>
  );
}

// =====================================
// ПОЛНАЯ СЦЕНА
// =====================================

function CinemaScene() {
  const fabric = useMemo(
    () => createFabric(),
    []
  );

  useEffect(() => {
    return () => fabric.dispose();
  }, [fabric]);

  return (
    <>
      <color
        attach="background"
        args={["#100909"]}
      />

      <ambientLight intensity={0.45} />

      <hemisphereLight
        args={["#ffe6c7", "#321014", 0.65]}
      />

      <directionalLight
        position={[1, 5.8, -4]}
        color="#ffdfb7"
        intensity={2.2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-far={30}
        shadow-normalBias={0.025}
      />

      <pointLight
        position={[-4.8, 4.5, 1]}
        color="#da252c"
        intensity={22}
        distance={12}
      />

      <pointLight
        position={[4.8, 4.5, 1]}
        color="#d9a45c"
        intensity={20}
        distance={12}
      />

      <pointLight
        position={[0, 3.8, -4.8]}
        color="#fff0d0"
        intensity={35}
        distance={13}
      />

      <Architecture fabric={fabric} />

      <CinemaScreen />

      <CinemaChairs fabric={fabric} />

      <CinematicEntrance fabric={fabric} />
    </>
  );
}

export default function LoginCinema3D() {
  return (
    <div className="absolute inset-0">

      <Canvas
        shadows
        dpr={1}
        frameloop="demand"
        camera={{
          position: [0, 4.65, 11.8],
          fov: 48,
          near: 0.1,
          far: 80,
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        fallback={
          <div className="grid h-full place-items-center bg-[#160d0c] text-[#d6b583]">
            LUMEN CINEMA
          </div>
        }
      >
        <CinemaScene />
      </Canvas>

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #08050580, transparent 30%, transparent 75%, #08050599)",
        }}
      />

    </div>
  );
}