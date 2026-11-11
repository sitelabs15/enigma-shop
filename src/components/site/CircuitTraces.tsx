import { useId } from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Trazos de circuito decorativos (tipo PCB).                        */
/*  Puramente decorativo: aria-hidden + pointer-events-none.          */
/*  Las animaciones se apagan con prefers-reduced-motion (styles.css). */
/* ------------------------------------------------------------------ */

type Pattern = {
  viewBox: string;
  /** Pistas base: rectas y diagonales de 45° con codos limpios. */
  traces: string[];
  /** Placas hexagonales: solo contorno, muy tenues. */
  plates: string[];
  /** Terminales / vías. [x, y, retardo del pulso en s] */
  nodes: Array<[number, number, number]>;
  /** Pista con energía naranja (la protagonista, como en el mockup). */
  hot: string;
  /** Pista con energía cyan, más discreta. */
  cool: string;
  /** Terminal naranja al final de `hot`. */
  hotNode: [number, number];
};

/** Horizontal: banners y paneles anchos. */
const BANNER: Pattern = {
  viewBox: "0 0 1200 400",
  traces: [
    "M1210 26 H1074 L996 104 V186 L928 254",
    "M1210 148 H1136 L1064 220 V318",
    "M1210 282 H1124 L1044 362 H930",
    "M1210 356 H1152 L1116 386",
    "M1092 386 V344 L1024 276 V206",
    "M-10 52 H104 L188 136 V216",
    "M-10 184 H64 L148 268",
    "M-10 300 H84 L164 378",
    "M-10 372 H124",
    "M312 386 V356 L384 284 H468",
    "M700 386 V366 L748 318",
    "M600 -10 V38 L660 98",
    "M120 -10 V44 L168 92",
  ],
  plates: [
    "M960 66 H1096 L1164 134 L1096 202 H960 L892 134 Z",
    "M1000 96 H1074 L1112 134 L1074 172 H1000 L962 134 Z",
    "M1088 268 H1180 L1232 320 L1180 372 H1088 L1036 320 Z",
    "M40 300 H120 L160 340 L120 380 H40 L0 340 Z",
  ],
  nodes: [
    [928, 254, 0],
    [1064, 318, 0.9],
    [930, 362, 1.7],
    [1024, 206, 2.4],
    [188, 216, 1.2],
    [148, 268, 2.2],
    [164, 378, 0.5],
    [384, 284, 1.5],
    [748, 318, 2.9],
    [660, 98, 0.7],
    [468, 284, 2],
  ],
  hot: "M1210 104 H1012 L868 248 V330 L792 386",
  cool: "M1210 282 H1124 L1044 362 H930",
  hotNode: [792, 386],
};

/**
 * Vertical / cuadrada: fondo de página (fixed).
 * La fuerza va en las bandas laterales, que en desktop quedan fuera del
 * contenedor de contenido; el centro se mantiene muy tenue.
 */
const PAGE: Pattern = {
  viewBox: "0 0 1200 1200",
  traces: [
    // banda izquierda
    "M70 -10 V210 L140 280 V520 L96 564 V820",
    "M-10 96 H48 L112 160 V360",
    "M-10 700 H64 L132 768 V980",
    "M-10 1120 H96 L150 1174 V1210",
    "M180 1210 V1120 L220 1080",
    // banda derecha
    "M1130 -10 V160 L1078 212 V430 L1128 480 V700",
    "M1210 120 H1160 L1098 182 V340",
    "M1210 560 H1150 L1088 622 V820",
    "M1210 980 H1140 L1076 1044 V1210",
    "M1004 1210 V1100 L1060 1044",
    // centro, muy tenue
    "M300 -10 V70 L380 150 H520",
    "M600 1210 V1140 L660 1080 H800",
    "M840 -10 V60 L900 120",
    "M250 620 H340 L390 670",
    "M780 760 H860 L920 700 V640",
  ],
  plates: [
    "M1000 250 H1124 L1188 314 L1124 378 H1000 L936 314 Z",
    "M1036 278 H1104 L1140 314 L1104 350 H1036 L1000 314 Z",
    "M120 760 H236 L296 820 L236 880 H120 L60 820 Z",
    "M156 792 H216 L250 826 L216 860 H156 L122 826 Z",
    "M1050 900 H1150 L1196 946 L1150 992 H1050 L1004 946 Z",
  ],
  nodes: [
    [140, 280, 0],
    [96, 564, 1.1],
    [132, 768, 2.3],
    [150, 1174, 0.6],
    [1078, 212, 1.8],
    [1128, 480, 0.3],
    [1098, 340, 2.7],
    [1088, 622, 1.5],
    [1076, 1044, 2],
    [380, 150, 0.9],
    [660, 1080, 2.5],
    [900, 120, 1.3],
    [390, 670, 0.2],
    [920, 640, 1.9],
  ],
  hot: "M1210 340 H1138 L1060 418 V660 L992 728 V1000",
  cool: "M70 -10 V210 L140 280 V520 L96 564 V820",
  hotNode: [992, 1000],
};

const PATTERNS = { banner: BANNER, page: PAGE } as const;

type Props = {
  /** Opacidad global del trazo. Por defecto 1 (controla con clases si quieres). */
  className?: string;
  /** Escala del patrón: útil para paneles pequeños. */
  scale?: number;
  /** Pausa las animaciones (p. ej. en slides que no están a la vista). */
  paused?: boolean;
  /** `banner` para franjas anchas, `page` para el fondo de la página. */
  variant?: keyof typeof PATTERNS;
};

export function CircuitTraces({ className, scale = 1, paused = false, variant = "banner" }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const glowId = `cg-${uid}`;
  const blueId = `cb-${uid}`;
  const pattern = PATTERNS[variant];

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={pattern.viewBox}
      preserveAspectRatio="xMidYMid slice"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full select-none",
        paused && "circuit-paused",
        className,
      )}
      style={scale !== 1 ? { transform: `scale(${scale})` } : undefined}
    >
      <defs>
        <linearGradient id={blueId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0.75" />
          <stop offset="55%" stopColor="var(--brand-blue-light)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--brand-blue)" stopOpacity="0.35" />
        </linearGradient>
        <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Placas hexagonales (contorno) */}
      <g
        fill="none"
        stroke={`url(#${blueId})`}
        strokeWidth="1"
        strokeLinejoin="round"
        opacity="0.35"
      >
        {pattern.plates.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>

      {/* Pistas base */}
      <g
        fill="none"
        stroke={`url(#${blueId})`}
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.5"
      >
        {pattern.traces.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>

      {/* Vías / terminales que respiran */}
      <g fill="var(--cyan)">
        {pattern.nodes.map(([x, y, delay]) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r="2.2"
            className="circuit-node"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </g>

      {/* Energía cyan viajando por una pista */}
      <path
        d={pattern.cool}
        pathLength={100}
        fill="none"
        stroke="var(--cyan)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="7 93"
        className="circuit-pulse"
        style={{ animationDuration: "11s", animationDelay: "1.5s" }}
        opacity="0.8"
      />

      {/* Energía naranja: la línea cálida del mockup */}
      <path
        d={pattern.hot}
        fill="none"
        stroke="color-mix(in oklab, var(--orange) 45%, transparent)"
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d={pattern.hot}
        pathLength={100}
        fill="none"
        stroke="var(--orange-glow)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="9 91"
        filter={`url(#${glowId})`}
        className="circuit-pulse"
        style={{ animationDuration: "8s" }}
        opacity="0.9"
      />
      <circle
        cx={pattern.hotNode[0]}
        cy={pattern.hotNode[1]}
        r="2.6"
        fill="var(--orange-glow)"
        className="circuit-node"
      />
    </svg>
  );
}
