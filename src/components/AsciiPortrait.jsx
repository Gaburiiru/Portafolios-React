import React, { useEffect, useRef, useState } from "react";
import { RAMP, ROWS, LEVELS } from "../data/retratoAscii";

const COLOR = "43, 245, 198";
const FLICKER_MILLIS = 140;
const FLICKER_CELLS = 14;
// Proporción de una celda de fuente monoespaciada (ancho / alto)
const CELL_ASPECT = 0.6;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Retrato en ASCII sobre la foto real. Con mouse, donde pasa el cursor se ve la foto;
 * con un toque (o clic) una línea de escaneo destapa la foto entera, y otro toque la vuelve a tapar.
 * Algunos caracteres cambian de a poco para que el retrato se vea vivo.
 */
export default function AsciiPortrait({ src, alt }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const [hovering, setHovering] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext("2d");
    const grid = ROWS.map((row) => [...row]);
    const levels = LEVELS.map((row) => [...row].map(Number));
    let cellW = 0;
    let cellH = 0;

    const drawCell = (x, y) => {
      ctx.clearRect(x * cellW, y * cellH, cellW, cellH);
      const level = levels[y][x];
      if (level === 0) return;
      ctx.fillStyle = `rgba(${COLOR}, ${0.25 + level * 0.083})`;
      ctx.fillText(grid[y][x], x * cellW, y * cellH);
    };

    const drawAll = () => {
      const { width, height } = el.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cellW = width / grid[0].length;
      cellH = height / grid.length;
      ctx.font = `bold ${Math.min(cellH, cellW / CELL_ASPECT) * 0.95}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = "top";
      ctx.clearRect(0, 0, width, height);
      grid.forEach((row, y) => row.forEach((_, x) => drawCell(x, y)));
    };

    drawAll();
    const resize = new ResizeObserver(drawAll);
    resize.observe(el);

    let timer;
    if (!prefersReducedMotion()) {
      // Cambia unos pocos caracteres por otros de densidad parecida
      timer = setInterval(() => {
        for (let i = 0; i < FLICKER_CELLS; i++) {
          const y = Math.floor(Math.random() * grid.length);
          const x = Math.floor(Math.random() * grid[0].length);
          const level = levels[y][x];
          if (level < 2) continue;
          const shifted = Math.min(RAMP.length - 1, Math.max(1, level + Math.round(Math.random() * 2 - 1)));
          grid[y][x] = Math.random() < 0.3 ? (Math.random() < 0.5 ? "0" : "1") : RAMP[shifted];
          drawCell(x, y);
        }
      }, FLICKER_MILLIS);
    }

    return () => {
      resize.disconnect();
      clearInterval(timer);
    };
  }, []);

  const trackCursor = (e) => {
    if (e.pointerType !== "mouse") return;
    const rect = wrap.current.getBoundingClientRect();
    wrap.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    wrap.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const toggle = () => setRevealed((value) => !value);

  return (
    <div
      ref={wrap}
      role="button"
      tabIndex={0}
      aria-pressed={revealed}
      aria-label={revealed ? "Volver al retrato ASCII" : "Mostrar la foto real"}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovering(true)}
      onPointerLeave={() => setHovering(false)}
      onPointerMove={trackCursor}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      }}
      className={`ascii-portrait ${hovering ? "is-hovering" : ""} ${revealed ? "is-revealed" : ""}`}
    >
      <img src={src} alt={alt} draggable={false} />
      <canvas ref={canvas} aria-hidden />
      <span className="ascii-scan" aria-hidden />
      <span className="ascii-lens" aria-hidden />
    </div>
  );
}
