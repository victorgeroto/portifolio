import { useEffect, useRef } from "react";

const STEP = 28;
const LEVELS = Array.from({ length: 9 }, (_, i) => -0.75 + i * 0.19);

interface Props {
  /** Elemento que cobre parte do fundo; as células atrás dele não são desenhadas. */
  maskSelector?: string;
}

/** Fundo topográfico estático, redesenhado apenas em resize ou troca de tema. */
export function TopoField({ maskSelector }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let field = new Float32Array(0);
    let line = "160 172 190";
    let accent = "76 111 219";
    let mask = { left: Infinity, right: -Infinity, top: Infinity };

    const readColors = () => {
      const style = getComputedStyle(document.documentElement);
      line = style.getPropertyValue("--topo-line").trim() || line;
      accent = style.getPropertyValue("--topo-accent").trim() || accent;
    };

    const readMask = () => {
      const element = maskSelector ? document.querySelector(maskSelector) : null;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      mask = { left: rect.left, right: rect.right, top: 0 };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / STEP) + 1;
      rows = Math.ceil(height / STEP) + 1;
      field = new Float32Array((cols + 1) * (rows + 1));
      readMask();
    };

    const masked = (x: number, y: number) => x + STEP > mask.left && x < mask.right && y > mask.top;

    const sample = () => {
      for (let row = 0; row <= rows; row++) {
        const y = row * STEP;
        for (let col = 0; col <= cols; col++) {
          const x = col * STEP;
          field[row * (cols + 1) + col] =
            0.5 * Math.sin(x * 0.0042) * Math.cos(y * 0.0051) +
            0.35 * Math.sin((x + y) * 0.0031) +
            0.25 * Math.cos(Math.hypot(x - width * 0.78, y - height * 0.3) * 0.0062);
        }
      }
    };

    const draw = () => {
      sample();
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;

      LEVELS.forEach((level, levelIndex) => {
        const major = levelIndex % 3 === 1;
        ctx.strokeStyle = major ? `rgb(${accent} / 0.38)` : `rgb(${line} / 0.14)`;
        ctx.beginPath();

        for (let row = 0; row < rows; row++) {
          const y0 = row * STEP;
          const y1 = y0 + STEP;
          for (let col = 0; col < cols; col++) {
            const x0 = col * STEP;
            if (masked(x0, y0)) continue;
            const x1 = x0 + STEP;
            const a = field[row * (cols + 1) + col];
            const b = field[row * (cols + 1) + col + 1];
            const c = field[(row + 1) * (cols + 1) + col + 1];
            const d = field[(row + 1) * (cols + 1) + col];
            const index = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (d > level ? 1 : 0);
            if (index === 0 || index === 15) continue;

            const top = (): [number, number] => [x0 + (STEP * (level - a)) / (b - a), y0];
            const right = (): [number, number] => [x1, y0 + (STEP * (level - b)) / (c - b)];
            const bottom = (): [number, number] => [x0 + (STEP * (level - d)) / (c - d), y1];
            const left = (): [number, number] => [x0, y0 + (STEP * (level - a)) / (d - a)];
            const segment = (start: [number, number], end: [number, number]) => {
              ctx.moveTo(start[0], start[1]);
              ctx.lineTo(end[0], end[1]);
            };

            switch (index) {
              case 1: case 14: segment(left(), bottom()); break;
              case 2: case 13: segment(bottom(), right()); break;
              case 3: case 12: segment(left(), right()); break;
              case 4: case 11: segment(top(), right()); break;
              case 6: case 9: segment(top(), bottom()); break;
              case 7: case 8: segment(top(), left()); break;
              case 5: segment(top(), right()); segment(left(), bottom()); break;
              case 10: segment(top(), left()); segment(bottom(), right()); break;
            }
          }
        }
        ctx.stroke();
      });
    };

    const redraw = () => {
      readColors();
      resize();
      draw();
    };

    redraw();
    window.addEventListener("resize", redraw);
    const observer = new MutationObserver(redraw);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    colorScheme.addEventListener("change", redraw);

    return () => {
      window.removeEventListener("resize", redraw);
      observer.disconnect();
      colorScheme.removeEventListener("change", redraw);
    };
  }, [maskSelector]);

  return <canvas ref={canvasRef} className="topo-field absolute inset-0 h-full w-full" aria-hidden="true" />;
}
