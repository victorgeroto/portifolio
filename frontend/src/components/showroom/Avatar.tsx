import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { Mode } from "./data";

/* Boneco estilizado: cabelo loiro volumoso, bigode, terno preto com detalhes em cinza e tênis branco. */
const COLORS = {
  skin: "#d8a382",
  skinShade: "#c28a69",
  hair: "#d8b46a",
  brow: "#b48a46",
  eye: "#1c130e",
  lips: "#9a5f4c",
  suit: "#17191e",
  shirt: "#0b0c0f",
  lapel: "#6e747f",
  tie: "#8a909a",
  square: "#f2f3f5",
  button: "#9aa0aa",
  shoe: "#f2f3f5",
  sole: "#cfd3d8",
};

type V3 = [number, number, number];
type Joint = "spine" | "neck" | "head" | "shL" | "elL" | "shR" | "elR" | "hipL" | "knL" | "hipR" | "knR";

interface Pose {
  hipsY: number;
  joints: Record<Joint, V3>;
}

/*
 * O boneco olha para +z. A direita dele fica em -x.
 * Rotação x negativa leva braços e pernas para frente.
 */
const POSES: Record<Mode, Pose> = {
  // Em pé, mostrando o celular com a mão direita
  mobile: {
    hipsY: 0.97,
    joints: {
      spine: [0.02, 0, 0],
      neck: [0.06, -0.05, 0],
      head: [0.06, -0.12, 0],
      shR: [-0.72, 0, 0.3],
      elR: [-1.02, 0, 0],
      shL: [-0.08, 0, -0.1],
      elL: [-0.25, 0, 0],
      hipL: [0, 0, -0.04],
      knL: [0.02, 0, 0],
      hipR: [0, 0, 0.04],
      knR: [0.02, 0, 0],
    },
  },
  // Sentado à mesa, mãos no teclado
  desktop: {
    hipsY: 0.58,
    joints: {
      spine: [0.1, 0, 0],
      neck: [0.02, 0, 0],
      head: [-0.06, 0, 0],
      shR: [-0.6, 0, 0.14],
      elR: [-0.95, 0, 0],
      shL: [-0.6, 0, -0.14],
      elL: [-0.95, 0, 0],
      hipL: [-1.52, 0, -0.06],
      knL: [1.5, 0, 0],
      hipR: [-1.52, 0, 0.06],
      knR: [1.5, 0, 0],
    },
  },
};

const JOINTS = Object.keys(POSES.mobile.joints) as Joint[];

function useMaterials() {
  return useMemo(() => {
    const m = (color: string, roughness = 0.75, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
    // tecido do terno: acabamento acetinado leve (material padrão, barato de renderizar)
    const fabric = (color: string) => m(color, 0.5, 0.08);
    return {
      skin: m(COLORS.skin, 0.65),
      skinShade: m(COLORS.skinShade, 0.7),
      hair: m(COLORS.hair, 0.85),
      brow: m(COLORS.brow, 0.85),
      eye: m(COLORS.eye, 0.3),
      lips: m(COLORS.lips, 0.6),
      suit: fabric(COLORS.suit),
      lapel: fabric(COLORS.lapel),
      shirt: m(COLORS.shirt, 0.7),
      tie: m(COLORS.tie, 0.3, 0.25),
      square: m(COLORS.square, 0.6),
      button: m(COLORS.button, 0.3, 0.4),
      shoe: m(COLORS.shoe, 0.55),
      sole: m(COLORS.sole, 0.8),
    };
  }, []);
}

type Mats = ReturnType<typeof useMaterials>;

/** Segmento afunilado com o pivô no topo, apontando para baixo (-y). */
function Seg({ r1, r2, len, material, y = 0 }: { r1: number; r2: number; len: number; material: THREE.Material; y?: number }) {
  return (
    <mesh position={[0, y - len / 2, 0]} material={material} castShadow>
      <cylinderGeometry args={[r1, r2, len, 24]} />
    </mesh>
  );
}

/** Esfera que arredonda as juntas (ombro, cotovelo, joelho). */
function Ball({ r, material, scale }: { r: number; material: THREE.Material; scale?: V3 }) {
  return (
    <mesh scale={scale} material={material}>
      <sphereGeometry args={[r, 24, 18]} />
    </mesh>
  );
}

function Head({ mat }: { mat: Mats }) {
  return (
    <group>
      {/* crânio e rosto */}
      <mesh position={[0, 0.11, 0]} scale={[0.92, 1.06, 0.98]} material={mat.skin}>
        <sphereGeometry args={[0.115, 32, 24]} />
      </mesh>
      {/* cabelo: topo + parte de trás + volume ondulado na frente */}
      <mesh position={[0, 0.138, -0.012]} scale={[0.97, 1.02, 1.0]} material={mat.hair}>
        <sphereGeometry args={[0.121, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
      </mesh>
      <mesh position={[0, 0.108, -0.012]} scale={[0.97, 1.04, 1]} material={mat.hair}>
        <sphereGeometry args={[0.119, 32, 16, Math.PI, Math.PI, 0, Math.PI * 0.64]} />
      </mesh>
      {(
        [
          [0.0, 0.226, 0.055, 0.05],
          [-0.052, 0.214, 0.045, 0.046],
          [0.052, 0.212, 0.04, 0.044],
          [0.028, 0.222, 0.082, 0.038],
          [-0.03, 0.22, 0.08, 0.036],
          [0.0, 0.232, 0.0, 0.05],
        ] as [number, number, number, number][]
      ).map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} material={mat.hair}>
          <sphereGeometry args={[r, 16, 12]} />
        </mesh>
      ))}
      {/* costeletas */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.103, 0.1, 0.03]} material={mat.hair}>
          <boxGeometry args={[0.012, 0.05, 0.03]} />
        </mesh>
      ))}
      {/* orelhas */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.107, 0.105, 0]} scale={[0.55, 1, 0.85]} material={mat.skin}>
          <sphereGeometry args={[0.026, 12, 10]} />
        </mesh>
      ))}
      {/* olhos e sobrancelhas */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.04, 0.122, 0.101]} material={mat.eye}>
            <sphereGeometry args={[0.012, 12, 10]} />
          </mesh>
          <mesh position={[s * 0.042, 0.148, 0.106]} rotation={[0, 0, s * -0.12]} material={mat.brow}>
            <boxGeometry args={[0.042, 0.009, 0.012]} />
          </mesh>
        </group>
      ))}
      {/* nariz */}
      <mesh position={[0, 0.1, 0.112]} scale={[0.8, 1, 1.1]} material={mat.skinShade}>
        <sphereGeometry args={[0.017, 12, 10]} />
      </mesh>
      {/* bigode */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.019, 0.074, 0.106]} rotation={[0, 0, Math.PI / 2 + s * 0.28]} material={mat.brow}>
          <capsuleGeometry args={[0.01, 0.026, 4, 8]} />
        </mesh>
      ))}
      {/* boca */}
      <mesh position={[0, 0.056, 0.106]} material={mat.lips}>
        <boxGeometry args={[0.03, 0.006, 0.006]} />
      </mesh>
    </group>
  );
}

function Hand({ side, mat }: { side: 1 | -1; mat: Mats }) {
  return (
    <group>
      <mesh position={[0, -0.04, 0]} scale={[0.85, 1, 0.42]} material={mat.skin}>
        <sphereGeometry args={[0.045, 20, 14]} />
      </mesh>
      {[-1.5, -0.5, 0.5, 1.5].map((i) => (
        <mesh key={i} position={[i * 0.0155, -0.088 + Math.abs(i) * 0.005, 0.004]} rotation={[0.25, 0, 0]} material={mat.skin}>
          <capsuleGeometry args={[0.0075, 0.03, 4, 8]} />
        </mesh>
      ))}
      <mesh position={[side * -0.038, -0.045, 0.014]} rotation={[0.3, 0, side * 0.75]} material={mat.skin}>
        <capsuleGeometry args={[0.0085, 0.028, 4, 8]} />
      </mesh>
    </group>
  );
}

function Arm({ side, mat, shoulderRef, elbowRef, handRef }: {
  side: 1 | -1;
  mat: Mats;
  shoulderRef: (g: THREE.Group | null) => void;
  elbowRef: (g: THREE.Group | null) => void;
  handRef?: RefObject<THREE.Group | null>;
}) {
  return (
    <group ref={shoulderRef} position={[side * 0.2, 0.52, 0]}>
      <Ball r={0.062} material={mat.suit} scale={[1, 0.95, 0.9]} />
      <Seg r1={0.055} r2={0.046} len={0.29} material={mat.suit} />
      <group ref={elbowRef} position={[0, -0.29, 0]}>
        <Ball r={0.047} material={mat.suit} />
        <Seg r1={0.046} r2={0.038} len={0.24} material={mat.suit} />
        {/* punho da camisa */}
        <Seg r1={0.036} r2={0.035} len={0.025} material={mat.shirt} y={-0.235} />
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[side * 0.024, -0.2 + i * 0.014, 0.031]} material={mat.button}>
            <sphereGeometry args={[0.0045, 8, 6]} />
          </mesh>
        ))}
        <group ref={handRef} position={[0, -0.27, 0]}>
          <Hand side={side} mat={mat} />
        </group>
      </group>
    </group>
  );
}

function Leg({ mat, side, hipRef, kneeRef }: {
  mat: Mats;
  side: 1 | -1;
  hipRef: (g: THREE.Group | null) => void;
  kneeRef: (g: THREE.Group | null) => void;
}) {
  return (
    <group ref={hipRef} position={[side * 0.09, -0.02, 0]}>
      <Ball r={0.078} material={mat.suit} />
      <Seg r1={0.076} r2={0.058} len={0.44} material={mat.suit} />
      <group ref={kneeRef} position={[0, -0.44, 0]}>
        <Ball r={0.058} material={mat.suit} />
        <Seg r1={0.056} r2={0.05} len={0.39} material={mat.suit} />
        {/* tênis branco */}
        <group position={[0, -0.42, 0]}>
          <RoundedBox args={[0.1, 0.07, 0.26]} radius={0.03} smoothness={4} position={[0, -0.03, 0.05]} material={mat.shoe} castShadow />
          <RoundedBox args={[0.106, 0.022, 0.266]} radius={0.01} smoothness={3} position={[0, -0.068, 0.05]} material={mat.sole} />
          <mesh position={[0, 0.003, 0.095]} rotation={[-0.35, 0, 0]} material={mat.sole}>
            <boxGeometry args={[0.045, 0.004, 0.08]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** Perfil do paletó (raio, altura): cintura marcada, ombros estruturados e barra no quadril. */
const JACKET_PROFILE: [number, number][] = [
  [0.0, -0.2], [0.152, -0.2], [0.156, -0.14], [0.145, -0.04], [0.132, 0.08], [0.138, 0.16],
  [0.158, 0.28], [0.172, 0.38], [0.172, 0.45], [0.13, 0.5], [0.075, 0.525], [0.0, 0.53],
];
const JACKET_SCALE = { x: 1.05, z: 0.64 };
/** phiStart = π deixa a frente do paletó no meio da textura (u = 0,5). */
const JACKET = new THREE.LatheGeometry(
  JACKET_PROFILE.map(([x, y]) => new THREE.Vector2(x, y)),
  64,
  Math.PI,
);

/**
 * Desenha lapelas, camisa, gravata, botões, bolsos e lenço direto na textura do paletó.
 * Assim os detalhes seguem a curva do corpo e nunca ficam soltos ou atravessando o tecido.
 * Coordenadas em metros, no espaço do tronco: x para os lados, y para cima.
 */
function makeJacketTexture() {
  const W = 2048;
  const H = 1024;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const pts = JACKET_PROFILE.slice(1, -1); // ignora os pontos de fechamento (raio 0)
  const n = JACKET_PROFILE.length - 1;

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const radiusAt = (y: number) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [r0, y0] = pts[i];
      const [r1, y1] = pts[i + 1];
      if (y >= y0 && y <= y1) return lerp(r0, r1, (y - y0) / (y1 - y0 || 1));
    }
    return y < pts[0][1] ? pts[0][0] : pts[pts.length - 1][0];
  };
  const vAt = (y: number) => {
    for (let i = 1; i < JACKET_PROFILE.length - 1; i++) {
      const y0 = JACKET_PROFILE[i][1];
      const y1 = JACKET_PROFILE[i + 1][1];
      if (y >= y0 && y <= y1) return (i + (y - y0) / (y1 - y0 || 1)) / n;
    }
    return y < JACKET_PROFILE[1][1] ? 1 / n : (n - 1) / n;
  };
  // ponto do corpo -> pixel da textura
  const P = (x: number, y: number): [number, number] => {
    const r = radiusAt(y) * JACKET_SCALE.x;
    const phi = Math.asin(Math.max(-0.99, Math.min(0.99, x / r)));
    return [(0.5 + phi / (Math.PI * 2)) * W, (1 - vAt(y)) * H];
  };
  const poly = (color: string, points: [number, number][]) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x, y], i) => {
      const [px, py] = P(x, y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
  };
  const rect = (color: string, cx: number, cy: number, w: number, h: number) =>
    poly(color, [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]]);
  const dot = (color: string, x: number, y: number, r: number) => {
    const [px, py] = P(x, y);
    const [rx] = P(x + r, y);
    const [, ry] = P(x, y + r);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(px, py, Math.abs(rx - px), Math.abs(ry - py), 0, 0, Math.PI * 2);
    ctx.fill();
  };

  ctx.fillStyle = COLORS.suit;
  ctx.fillRect(0, 0, W, H);

  // camisa no decote em V
  poly(COLORS.shirt, [[0, 0.26], [-0.06, 0.5], [0.06, 0.5]]);
  // gravata: nó + lâmina
  poly(COLORS.tie, [[-0.014, 0.49], [0.014, 0.49], [0.01, 0.462], [-0.01, 0.462]]);
  poly(COLORS.tie, [[-0.009, 0.462], [0.009, 0.462], [0.016, 0.3], [0, 0.282], [-0.016, 0.3]]);
  // lapelas com recorte (notch) e gola contornando o pescoço
  for (const sd of [-1, 1]) {
    poly(COLORS.lapel, [
      [sd * 0.0, 0.26], [sd * 0.056, 0.46], [sd * 0.092, 0.452], [sd * 0.086, 0.47],
      [sd * 0.07, 0.5], [sd * 0.05, 0.5], [sd * 0.034, 0.28],
    ]);
  }
  ctx.fillStyle = COLORS.lapel;
  ctx.fillRect(0, (1 - vAt(0.522)) * H, W, (vAt(0.522) - vAt(0.5)) * H);
  // botões, bolsos com aba e bolso do peito com lenço branco
  dot(COLORS.button, 0, 0.2, 0.009);
  dot(COLORS.button, 0, 0.11, 0.009);
  for (const sd of [-1, 1]) rect(COLORS.lapel, sd * 0.085, -0.05, 0.075, 0.018);
  rect(COLORS.lapel, 0.095, 0.385, 0.05, 0.007);
  poly(COLORS.square, [[0.075, 0.389], [0.08, 0.402], [0.09, 0.396], [0.1, 0.405], [0.11, 0.393], [0.115, 0.389]]);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

interface AvatarProps {
  mode: Mode;
  /** Mão direita, usada para posicionar o celular. */
  handRef: RefObject<THREE.Group | null>;
}

export function Avatar({ mode, handRef }: AvatarProps) {
  const mat = useMaterials();
  const jacket = useMemo(() => new THREE.MeshStandardMaterial({ map: makeJacketTexture(), roughness: 0.5, metalness: 0.08 }), []);
  const hips = useRef<THREE.Group>(null);
  const joints = useRef<Partial<Record<Joint, THREE.Group>>>({});
  const bind = (key: Joint) => (g: THREE.Group | null) => {
    if (g) joints.current[key] = g;
  };

  useFrame((state, dt) => {
    const pose = POSES[mode];
    const t = state.clock.elapsedTime;
    const k = 5; // velocidade da transição entre poses
    const delta = Math.min(dt, 0.12);
    if (hips.current) hips.current.position.y = THREE.MathUtils.damp(hips.current.position.y, pose.hipsY, k, delta);

    for (const key of JOINTS) {
      const g = joints.current[key];
      if (!g) continue;
      const target = [...pose.joints[key]] as V3;
      // respiração e pequenos movimentos de vida
      if (key === "spine") target[0] += Math.sin(t * 1.6) * 0.012;
      if (key === "head") target[1] += Math.sin(t * 0.55) * 0.05;
      if (mode === "desktop" && key === "elL") target[0] += Math.sin(t * 13) * 0.035;
      if (mode === "desktop" && key === "elR") target[0] += Math.sin(t * 13 + 1.7) * 0.035;
      if (mode === "mobile" && key === "elR") target[0] += Math.sin(t * 1.2) * 0.02;
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, target[0], k, delta);
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, target[1], k, delta);
      g.rotation.z = THREE.MathUtils.damp(g.rotation.z, target[2], k, delta);
    }
  });

  return (
    <group ref={hips} position={[0, POSES[mode].hipsY, 0]}>
      {/* quadril (calça social) */}
      <mesh position={[0, 0.01, 0]} scale={[0.9, 0.55, 0.68]} material={mat.suit} castShadow>
        <sphereGeometry args={[0.15, 32, 20]} />
      </mesh>
      <Leg side={1} mat={mat} hipRef={bind("hipL")} kneeRef={bind("knL")} />
      <Leg side={-1} mat={mat} hipRef={bind("hipR")} kneeRef={bind("knR")} />

      {/* tronco: paletó afunilado na cintura, camisa preta, lapelas e botões */}
      <group ref={bind("spine")} position={[0, 0.05, 0]}>
        <mesh geometry={JACKET} scale={[JACKET_SCALE.x, 1, JACKET_SCALE.z]} material={jacket} castShadow />
        {/* gola da camisa */}
        <mesh position={[0, 0.53, 0.005]} material={mat.shirt}>
          <cylinderGeometry args={[0.058, 0.066, 0.05, 24]} />
        </mesh>
        <group ref={bind("neck")} position={[0, 0.57, 0]}>
          <mesh position={[0, 0.035, 0]} material={mat.skin}>
            <cylinderGeometry args={[0.044, 0.049, 0.1, 20]} />
          </mesh>
          <group ref={bind("head")} position={[0, 0.07, 0]}>
            <Head mat={mat} />
          </group>
        </group>
        <Arm side={1} mat={mat} shoulderRef={bind("shL")} elbowRef={bind("elL")} />
        <Arm side={-1} mat={mat} shoulderRef={bind("shR")} elbowRef={bind("elR")} handRef={handRef} />
      </group>
    </group>
  );
}
