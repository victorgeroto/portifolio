import { useEffect, useMemo, useRef, useState, type ComponentRef, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Avatar } from "./Avatar";
import type { Mode, ShowProject, Step } from "./data";

type Controls = ComponentRef<typeof OrbitControls>;

export interface SceneProps {
  project: ShowProject;
  mode: Mode;
  step: Step;
  autoRotate: boolean;
  /** Muda para recentralizar a câmera na etapa atual. */
  resetKey: number;
  /** Cada novo id aplica o fator de zoom (menor que 1 aproxima). */
  zoom: { id: number; factor: number };
  /** Pausa a renderização quando a seção está fora da tela. */
  active: boolean;
  dark: boolean;
  onInteract: () => void;
}

/* ---------- Texturas das telas ---------- */

const loader = new THREE.TextureLoader();
const cache = new Map<string, Promise<THREE.Texture>>();

function loadTexture(src: string) {
  let promise = cache.get(src);
  if (!promise) {
    promise = new Promise((resolve, reject) =>
      loader.load(
        src,
        (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 8;
          resolve(t);
        },
        undefined,
        reject,
      ),
    );
    cache.set(src, promise);
  }
  return promise;
}

/** Preenche a tela sem distorcer, ancorando no topo da captura. */
function fitCover(t: THREE.Texture, aspect: number) {
  const img = t.image as { width: number; height: number };
  const ia = img.width / img.height;
  if (ia > aspect) {
    const r = aspect / ia;
    t.repeat.set(r, 1);
    t.offset.set((1 - r) / 2, 0);
  } else {
    const r = ia / aspect;
    t.repeat.set(1, r);
    t.offset.set(0, 1 - r);
  }
}

function ScreenPlane({ src, width, height, ...props }: { src: string; width: number; height: number } & ThreeElements["mesh"]) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);

  useEffect(() => {
    let alive = true;
    let clone: THREE.Texture | null = null;
    loadTexture(src)
      .then((base) => {
        if (!alive) return;
        clone = base.clone();
        fitCover(clone, width / height);
        clone.needsUpdate = true;
        setTex(clone);
        if (mat.current) mat.current.opacity = 0.15; // troca com fade
      })
      .catch(() => {
        // Mantém a tela neutra se uma imagem isolada falhar, sem derrubar a cena inteira.
        if (alive) setTex(null);
      });
    return () => {
      alive = false;
      clone?.dispose();
    };
  }, [src, width, height]);

  // O material pode ter sido compilado antes da imagem chegar: recompila com o "map"
  useEffect(() => {
    if (mat.current) mat.current.needsUpdate = true;
  }, [tex]);

  useFrame((_, dt) => {
    const m = mat.current;
    if (m && m.opacity < 1) m.opacity = Math.min(1, m.opacity + dt * 2.5);
  });

  return (
    <mesh {...props}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial ref={mat} map={tex} color={tex ? "#ffffff" : "#0b0d12"} toneMapped={false} transparent />
    </mesh>
  );
}

/* ---------- Objetos da cena ---------- */

function useAppear(visible: boolean) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const s = THREE.MathUtils.damp(g.scale.x, visible ? 1 : 0.001, 6, Math.min(dt, 0.05));
    g.scale.setScalar(s);
    g.visible = s > 0.01;
  });
  return ref;
}

function Phone({ src, visible, handRef, phoneRef }: {
  src: string;
  visible: boolean;
  handRef: RefObject<THREE.Group | null>;
  phoneRef: RefObject<THREE.Group | null>;
}) {
  const appear = useAppear(visible);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  // O celular acompanha a mão direita do boneco
  useFrame(() => {
    const g = phoneRef.current;
    const hand = handRef.current;
    if (!g || !hand) return;
    hand.getWorldPosition(tmp);
    g.position.set(tmp.x + 0.005, tmp.y + 0.02, tmp.z + 0.1);
  });

  return (
    <group ref={phoneRef} rotation={[-0.12, 0.18, 0]}>
      <group ref={appear} scale={0.001}>
       <group scale={1.4}>
        <RoundedBox args={[0.148, 0.3, 0.014]} radius={0.012} smoothness={4}>
          <meshStandardMaterial color="#15171c" roughness={0.35} metalness={0.5} />
        </RoundedBox>
        <ScreenPlane src={src} width={0.134} height={0.282} position={[0, -0.003, 0.0075]} />
        <mesh position={[0, 0.1445, 0.0079]}>
          <boxGeometry args={[0.022, 0.0035, 0.001]} />
          <meshBasicMaterial color="#05060a" />
        </mesh>
       </group>
      </group>
    </group>
  );
}

function Workstation({ src, visible }: { src: string; visible: boolean }) {
  const appear = useAppear(visible);
  const wood = "#6b4f3a";
  const metal = "#2a2d34";
  const chair = "#22252c";

  return (
    <group ref={appear} scale={0.001}>
      {/* mesa */}
      <mesh position={[0, 0.725, 0.62]}>
        <boxGeometry args={[1.3, 0.04, 0.6]} />
        <meshStandardMaterial color={wood} roughness={0.7} />
      </mesh>
      {[-0.6, 0.6].flatMap((x) =>
        [0.36, 0.88].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.352, z]}>
            <boxGeometry args={[0.04, 0.705, 0.04]} />
            <meshStandardMaterial color={metal} roughness={0.5} metalness={0.5} />
          </mesh>
        )),
      )}

      {/* monitor virado para o boneco (-z) */}
      <group position={[0, 0, 0.86]}>
        <mesh position={[0, 0.752, 0.02]}>
          <boxGeometry args={[0.3, 0.015, 0.18]} />
          <meshStandardMaterial color={metal} metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.88, 0.04]}>
          <boxGeometry args={[0.05, 0.26, 0.035]} />
          <meshStandardMaterial color={metal} metalness={0.6} roughness={0.4} />
        </mesh>
        <RoundedBox args={[0.96, 0.62, 0.035]} radius={0.015} smoothness={3} position={[0, 1.07, 0]}>
          <meshStandardMaterial color="#111318" roughness={0.4} metalness={0.4} />
        </RoundedBox>
        <ScreenPlane src={src} width={0.92} height={0.575} position={[0, 1.07, -0.0185]} rotation={[0, Math.PI, 0]} />
      </group>

      {/* teclado, mouse e caneca */}
      <mesh position={[0, 0.753, 0.43]}>
        <boxGeometry args={[0.44, 0.016, 0.14]} />
        <meshStandardMaterial color="#1c1f26" roughness={0.6} />
      </mesh>
      <mesh position={[0.33, 0.758, 0.45]} scale={[0.6, 0.35, 1]}>
        <sphereGeometry args={[0.04, 16, 12]} />
        <meshStandardMaterial color="#1c1f26" roughness={0.5} />
      </mesh>
      <mesh position={[-0.47, 0.795, 0.55]}>
        <cylinderGeometry args={[0.04, 0.036, 0.1, 20]} />
        <meshStandardMaterial color="#eef1f5" roughness={0.5} />
      </mesh>

      {/* cadeira */}
      <group position={[0, 0, -0.02]}>
        <RoundedBox args={[0.5, 0.07, 0.48]} radius={0.03} smoothness={3} position={[0, 0.45, 0]}>
          <meshStandardMaterial color={chair} roughness={0.8} />
        </RoundedBox>
        <RoundedBox args={[0.46, 0.55, 0.06]} radius={0.03} smoothness={3} position={[0, 0.8, -0.25]} rotation={[-0.08, 0, 0]}>
          <meshStandardMaterial color={chair} roughness={0.8} />
        </RoundedBox>
        <mesh position={[0, 0.27, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.32, 12]} />
          <meshStandardMaterial color={metal} metalness={0.7} roughness={0.3} />
        </mesh>
        {Array.from({ length: 5 }, (_, i) => {
          const a = (i / 5) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <mesh position={[0, 0.08, 0.15]}>
                <boxGeometry args={[0.04, 0.03, 0.3]} />
                <meshStandardMaterial color={metal} metalness={0.7} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.03, 0.29]}>
                <sphereGeometry args={[0.03, 12, 10]} />
                <meshStandardMaterial color="#0c0d10" />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

/** Sombra suave no chão (mais leve que sombras em tempo real). */
function BlobShadow({ position, scale }: { position: [number, number, number]; scale: [number, number] }) {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,0.55)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={scale} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  );
}

/** Fundo limpo: o gradiente vem do CSS; aqui só um piso circular suave. */
function Backdrop({ dark }: { dark: boolean }) {
  const floor = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, dark ? "rgba(140,160,210,0.16)" : "rgba(27,58,140,0.10)");
    g.addColorStop(0.7, dark ? "rgba(140,160,210,0.05)" : "rgba(27,58,140,0.04)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, [dark]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0.2]}>
      <circleGeometry args={[2.6, 64]} />
      <meshBasicMaterial map={floor} transparent depthWrite={false} />
    </mesh>
  );
}

/* ---------- Câmera por etapas ---------- */

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const SHOTS = {
  mobileOverview: { pos: V(-0.75, 1.45, 2.15), target: V(0, 1.22, 0.15) },
  desktopOverview: { pos: V(1.9, 1.95, -1.9), target: V(0, 0.95, 0.45) },
  desktopScreen: { pos: V(0.42, 1.24, -0.2), target: V(0, 1.07, 0.86) },
};

function CameraRig({ mode, step, resetKey, zoom, phoneRef, controlsRef, animating }: {
  mode: Mode;
  step: Step;
  resetKey: number;
  zoom: { id: number; factor: number };
  phoneRef: RefObject<THREE.Group | null>;
  controlsRef: RefObject<Controls | null>;
  animating: RefObject<boolean>;
}) {
  const camera = useThree((s) => s.camera);
  const custom = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const phonePos = useMemo(() => new THREE.Vector3(), []);

  // Nova etapa, modo ou "centralizar": volta para o enquadramento planejado
  const shotKey = `${mode}|${step.kind}|${step.screen.src}|${resetKey}`;
  useEffect(() => {
    custom.current = null;
    animating.current = true;
  }, [shotKey, animating]);

  // Zoom pelos botões: aproxima/afasta mantendo o ponto de foco
  useEffect(() => {
    const c = controlsRef.current;
    if (!c || zoom.id === 0) return;
    const target = c.target.clone();
    const offset = camera.position.clone().sub(target).multiplyScalar(zoom.factor);
    const len = THREE.MathUtils.clamp(offset.length(), 0.45, 7);
    custom.current = { pos: target.clone().add(offset.setLength(len)), target };
    animating.current = true;
  }, [zoom, camera, controlsRef, animating]);

  const goal = () => {
    if (custom.current) return custom.current;
    if (mode === "desktop") return step.kind === "overview" ? SHOTS.desktopOverview : SHOTS.desktopScreen;
    if (step.kind === "overview" || !phoneRef.current) return SHOTS.mobileOverview;
    phoneRef.current.getWorldPosition(phonePos);
    return { pos: phonePos.clone().add(V(-0.08, 0.02, 0.8)), target: phonePos.clone() };
  };

  useFrame((_, dt) => {
    const c = controlsRef.current;
    if (!c || !animating.current) return;
    const g = goal();
    const k = 1 - Math.exp(-3.2 * Math.min(dt, 0.05));
    camera.position.lerp(g.pos, k);
    c.target.lerp(g.target, k);
    c.update();
    if (camera.position.distanceTo(g.pos) < 0.003 && c.target.distanceTo(g.target) < 0.003) animating.current = false;
  });

  return null;
}

/** No celular, arrastar na vertical rola a página; na horizontal gira a cena. */
function TouchScrollFix() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const id = requestAnimationFrame(() => (gl.domElement.style.touchAction = "pan-y"));
    return () => cancelAnimationFrame(id);
  }, [gl]);
  return null;
}

function World({ project, mode, step, autoRotate, resetKey, zoom, dark, onInteract }: SceneProps) {
  const handRef = useRef<THREE.Group>(null);
  const phoneRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<Controls>(null);
  const animating = useRef(true);

  // Pré-carrega todas as telas do projeto para trocar sem atraso
  useEffect(() => {
    [...project.screens.desktop, ...project.screens.mobile].forEach((s) => void loadTexture(s.src));
  }, [project]);

  const mobileSrc = mode === "mobile" ? step.screen.src : project.screens.mobile[0].src;
  const desktopSrc = mode === "desktop" ? step.screen.src : project.screens.desktop[0].src;

  return (
    <>
      <Backdrop dark={dark} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#dfe8ff", "#0b0d12", 0.7]} />
      <directionalLight position={[2.5, 5, 3.5]} intensity={1.6} />
      <directionalLight position={[-3, 2.5, -3]} intensity={1.1} color="#5b7fe0" />
      <pointLight
        position={mode === "mobile" ? [-0.3, 1.4, 0.8] : [0, 1.1, 0.6]}
        color={project.accent}
        intensity={0.9}
        distance={2.6}
      />

      <Avatar mode={mode} handRef={handRef} />
      <Phone src={mobileSrc} visible={mode === "mobile"} handRef={handRef} phoneRef={phoneRef} />
      <Workstation src={desktopSrc} visible={mode === "desktop"} />
      <BlobShadow position={[0, 0.003, mode === "desktop" ? 0.3 : 0]} scale={mode === "desktop" ? [1.9, 1.6] : [0.9, 0.7]} />

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 2 + 0.05}
        autoRotate={autoRotate}
        autoRotateSpeed={0.8}
        onStart={() => {
          animating.current = false;
          onInteract();
        }}
      />
      <TouchScrollFix />
      <CameraRig
        mode={mode}
        step={step}
        resetKey={resetKey}
        zoom={zoom}
        phoneRef={phoneRef}
        controlsRef={controlsRef}
        animating={animating}
      />
    </>
  );
}

export default function Scene(props: SceneProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={props.active ? "always" : "never"}
      camera={{ fov: 38, near: 0.05, far: 80, position: [1.9, 1.95, -1.9] }}
      gl={{ antialias: true, alpha: true }}
    >
      <World {...props} />
    </Canvas>
  );
}
