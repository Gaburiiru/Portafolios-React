import React from "react";

/*
  La misma escena que la cabecera del README de GitHub: el sol con franjas apoyado en el
  horizonte y el piso de grilla con las líneas que convergen hacia el centro del sol.
  Es un SVG que cubre el hero (slice), así el sol queda centrado en cualquier ancho.
*/

const WIDTH = 1200;
const HEIGHT = 800;
const HORIZON = 540;
const SUN = { x: 600, y: 400, r: 170 };

// Puntos del borde inferior hacia donde salen las líneas del camino
const RAY_ENDS = [-1500, -900, -450, -100, 200, 420, 600, 780, 1000, 1300, 1650, 2100, 2700];
// Líneas horizontales del piso: más juntas cerca del horizonte, como en perspectiva
const FLOOR_ROWS = [3, 9, 18, 31, 49, 74, 108, 154, 214];
// Franjas oscuras sobre la mitad baja del sol: [y relativa al centro, alto]
const SUN_STRIPES = [[20, 4], [48, 7], [76, 10], [104, 13], [132, 16]];

const STARS = [
  [80, 70, 1.6], [190, 170, 1.2], [300, 50, 1.4], [420, 130, 1], [760, 60, 1.5], [880, 150, 1.1],
  [990, 90, 1.6], [1110, 180, 1.2], [1150, 50, 1], [40, 250, 1.1], [1060, 280, 1.3], [140, 330, 1],
];

export default function RetroScene() {
  return (
    <svg
      className="retro-scene absolute inset-0 w-full h-full"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a0316" />
          <stop offset="0.68" stopColor="#1c0638" />
          <stop offset="1" stopColor="#2a0848" />
        </linearGradient>
        <linearGradient id="scene-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f9f002" />
          <stop offset="0.45" stopColor="#ff8a3d" />
          <stop offset="1" stopColor="#ff2bd6" />
        </linearGradient>
        <linearGradient id="scene-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff2bd6" stopOpacity="0.9" />
          <stop offset="1" stopColor="#05d9e8" stopOpacity="0.35" />
        </linearGradient>
        <mask id="scene-stripes">
          <rect width={WIDTH} height={HEIGHT} fill="#fff" />
          {SUN_STRIPES.map(([dy, h]) => (
            <rect key={dy} x="0" y={SUN.y + dy} width={WIDTH} height={h} fill="#000" />
          ))}
        </mask>
        <clipPath id="scene-above">
          <rect width={WIDTH} height={HORIZON} />
        </clipPath>
        <clipPath id="scene-below">
          <rect y={HORIZON} width={WIDTH} height={HEIGHT - HORIZON} />
        </clipPath>
        <filter id="scene-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <filter id="scene-glow" x="-10%" y="-400%" width="120%" height="900%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width={WIDTH} height={HEIGHT} fill="url(#scene-sky)" />

      <g className="scene-stars">
        {STARS.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>

      <g className="scene-sun" clipPath="url(#scene-above)">
        <circle className="scene-halo" cx={SUN.x} cy={SUN.y} r={SUN.r + 12} fill="#ff2bd6" filter="url(#scene-blur)" />
        <circle cx={SUN.x} cy={SUN.y} r={SUN.r} fill="url(#scene-sun)" mask="url(#scene-stripes)" />
      </g>

      <rect y={HORIZON} width={WIDTH} height={HEIGHT - HORIZON} fill="#0a0316" />
      <g clipPath="url(#scene-below)" stroke="url(#scene-floor)" strokeWidth="1.5" fill="none">
        {RAY_ENDS.map((x) => (
          <line key={x} x1={SUN.x} y1={HORIZON} x2={x} y2={HEIGHT} />
        ))}
        <g className="scene-rows">
          {FLOOR_ROWS.map((dy) => (
            <line key={dy} x1="0" y1={HORIZON + dy} x2={WIDTH} y2={HORIZON + dy} />
          ))}
        </g>
      </g>
      <line x1="0" y1={HORIZON} x2={WIDTH} y2={HORIZON} stroke="#ff2bd6" strokeWidth="2" filter="url(#scene-glow)" />
    </svg>
  );
}
