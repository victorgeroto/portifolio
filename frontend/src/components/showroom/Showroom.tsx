import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { useI18n } from "@/lib/i18n";
import { ArrowUpRight } from "../Icons";
import { Reveal, Section } from "../Layout";
import { SHOW_PROJECTS, buildSteps, type Mode } from "./data";

// Three.js só é baixado quando o visitante chega perto desta seção
const Scene = lazy(() => import("./Scene"));

class SceneBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function StaticPreview({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="showroom-static">
      <div className="showroom-static-frame">
        <span className="showroom-static-bar" aria-hidden="true"><i /><i /><i /></span>
        <img src={src} alt={alt} />
      </div>
    </div>
  );
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function useIsDark() {
  const read = () => {
    const forced = document.documentElement.dataset.theme;
    if (forced === "dark" || forced === "light") return forced === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  };
  const [dark, setDark] = useState(read);
  useEffect(() => {
    const update = () => setDark(read());
    const mo = new MutationObserver(update);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", update);
    return () => {
      mo.disconnect();
      mq.removeEventListener("change", update);
    };
  }, []);
  return dark;
}

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <rect x="7" y="2.5" width="10" height="19" rx="2" />
    <path d="M11 18.5h2" />
  </svg>
);
const MonitorIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <rect x="3" y="4" width="18" height="12" rx="1.5" />
    <path d="M9 20h6M12 16v4" />
  </svg>
);

export function Showroom() {
  const { t, l } = useI18n();
  const [projectIndex, setProjectIndex] = useState(0);
  const [mode, setMode] = useState<Mode>("desktop");
  const [stepIndex, setStepIndex] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [zoom, setZoom] = useState({ id: 0, factor: 1 });
  const [touched, setTouched] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const dark = useIsDark();
  const webgl = useMemo(hasWebGL, []);
  const sceneInteractive = webgl && !sceneFailed;

  const project = SHOW_PROJECTS[projectIndex];
  const steps = useMemo(() => buildSteps(project, mode), [project, mode]);
  const step = steps[Math.min(stepIndex, steps.length - 1)];

  // Trocar de projeto ou de modo recomeça da primeira etapa
  useEffect(() => setStepIndex(0), [projectIndex, mode]);

  // Carrega a cena perto da tela e só anima enquanto está visível
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setMounted(true), { rootMargin: "500px 0px" });
    const seen = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    near.observe(el);
    seen.observe(el);
    return () => {
      near.disconnect();
      seen.disconnect();
    };
  }, []);

  const go = (i: number) => setStepIndex((i + steps.length) % steps.length);
  const zoomBy = (factor: number) => setZoom((z) => ({ id: z.id + 1, factor }));

  const loading = (
    <div className="showroom-loading">
      <span className="showroom-spinner" aria-hidden="true" />
      {t("loading3d")}
    </div>
  );

  return (
    <Section id="showroom">
      <p className="-mt-2 mb-5 max-w-2xl text-sm leading-relaxed text-muted-foreground">{t("showroomIntro")}</p>
      <Reveal>
        <div className="showroom surface overflow-hidden" style={{ "--project-accent": project.accent } as CSSProperties}>
          {/* Projetos + modo de visualização */}
          <div className="showroom-head border-b border-line">
            <div className="flex gap-2 overflow-x-auto" role="tablist" aria-label={t("projects")}>
              {SHOW_PROJECTS.map((p, i) => (
                <button
                  key={p.slug}
                  type="button"
                  role="tab"
                  aria-selected={i === projectIndex}
                  className={`showcase-tab ${i === projectIndex ? "is-active" : ""}`}
                  onClick={() => setProjectIndex(i)}
                >
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {p.name}
                </button>
              ))}
            </div>
            <div className="showroom-modes" role="group" aria-label={t("viewAs")}>
              <button type="button" aria-pressed={mode === "desktop"} onClick={() => setMode("desktop")}>
                <MonitorIcon /> {t("modeDesktop")}
              </button>
              <button type="button" aria-pressed={mode === "mobile"} onClick={() => setMode("mobile")}>
                <PhoneIcon /> {t("modeMobile")}
              </button>
            </div>
          </div>

          {/* Cena 3D */}
          <div ref={stageRef} className="showroom-stage" aria-label={`${project.name} · ${l(step.title)}`}>
            {!sceneInteractive ? (
              <StaticPreview src={step.screen.src} alt={`${project.name}: ${l(step.title)}`} />
            ) : mounted ? (
              <Suspense fallback={loading}>
                <SceneBoundary onError={() => setSceneFailed(true)}>
                  <Scene
                    project={project}
                    mode={mode}
                    step={step}
                    autoRotate={autoRotate}
                    resetKey={resetKey}
                    zoom={zoom}
                    active={active}
                    dark={dark}
                    onInteract={() => setTouched(true)}
                  />
                </SceneBoundary>
              </Suspense>
            ) : (
              loading
            )}

            {sceneInteractive && (
              <>
                <span className={`showroom-hint mono-sm ${touched ? "is-hidden" : ""}`}>⟲ {t("dragHint")}</span>
                <div className="showroom-tools">
                  <button type="button" aria-pressed={autoRotate} onClick={() => setAutoRotate((v) => !v)} title={t("autoRotate")}>
                    360°
                  </button>
                  <button type="button" onClick={() => zoomBy(1.2)} aria-label={t("zoomOut")} title={t("zoomOut")}>
                    −
                  </button>
                  <button type="button" onClick={() => zoomBy(0.82)} aria-label={t("zoomIn")} title={t("zoomIn")}>
                    +
                  </button>
                  <button type="button" onClick={() => setResetKey((k) => k + 1)} title={t("resetView")}>
                    ⌖
                  </button>
                </div>
                <span className="showroom-source mono-sm">
                  <i /> {step.screen.preview ? l({ pt: "Prévia reconstituída · dados ilustrativos", en: "Rebuilt preview · illustrative data" }) : l(project.source)}
                </span>
              </>
            )}
          </div>

          {/* Etapas */}
          <div className="showroom-steps border-t border-line">
            <div className="min-w-0">
              <p className="mono-sm text-accent">
                {t("step")} {String(stepIndex + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
                <span className="text-muted-foreground"> · {mode === "mobile" ? t("modeMobile") : t("modeDesktop")}</span>
              </p>
              <h3 className="mt-1.5 text-lg font-bold tracking-tight">{l(step.title)}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {l(step.caption)}{" "}
                <a className="link inline-flex items-center gap-0.5 whitespace-nowrap" href={step.screen.src} target="_blank" rel="noopener">
                  {t("openCapture")} <ArrowUpRight className="size-3" />
                </a>
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <div className="showroom-dots" role="tablist" aria-label={t("step")}>
                {steps.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={i === stepIndex}
                    aria-label={`${t("step")} ${i + 1}: ${l(s.title)}`}
                    onClick={() => go(i)}
                  />
                ))}
              </div>
              <button type="button" className="round-btn" aria-label={t("prevStep")} onClick={() => go(stepIndex - 1)}>
                ←
              </button>
              <button type="button" className="round-btn" aria-label={t("nextStep")} onClick={() => go(stepIndex + 1)}>
                →
              </button>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
