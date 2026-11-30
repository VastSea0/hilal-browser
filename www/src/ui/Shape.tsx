import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SHAPES, SHAPE_STEPS, type ShapeName } from "./shapeData";

export type { ShapeName };

const ANGLES = Array.from({ length: SHAPE_STEPS }, (_, k) => -Math.PI / 2 + (2 * Math.PI * k) / SHAPE_STEPS);
const COS = ANGLES.map(Math.cos);
const SIN = ANGLES.map(Math.sin);

function outline(radii: ArrayLike<number>): string {
  let d = "";
  for (let k = 0; k < SHAPE_STEPS; k++) {
    const x = 50 + radii[k] * COS[k];
    const y = 50 + radii[k] * SIN[k];
    d += `${k ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return `${d}Z`;
}

const pathCache = new Map<ShapeName, string>();

export function shapePath(name: ShapeName): string {
  let d = pathCache.get(name);
  if (!d) {
    d = outline(SHAPES[name]);
    pathCache.set(name, d);
  }
  return d;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Position of a spring (mass 1) going from 0 to 1, t seconds in.
function springAt(stiffness: number, ratio: number, t: number) {
  const w0 = Math.sqrt(stiffness);
  if (ratio < 1) {
    const wd = w0 * Math.sqrt(1 - ratio * ratio);
    return 1 - Math.exp(-ratio * w0 * t) * (Math.cos(wd * t) + ((ratio * w0) / wd) * Math.sin(wd * t));
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
}

const settleCache = new Map<string, number>();

// How long the spring takes to stay within 0.1% of the end.
function settleTime(stiffness: number, ratio: number) {
  const key = `${stiffness}/${ratio}`;
  let end = settleCache.get(key);
  if (end === undefined) {
    end = 0;
    for (let t = 0; t < 4; t += 0.004) {
      if (Math.abs(springAt(stiffness, ratio, t) - 1) > 0.001) end = t;
    }
    settleCache.set(key, end);
  }
  return end;
}

function runSpring(stiffness: number, ratio: number, onUpdate: (progress: number) => void) {
  const end = settleTime(stiffness, ratio);
  const start = performance.now();
  let frame = requestAnimationFrame(function tick(now) {
    const t = (now - start) / 1000;
    if (t >= end) {
      onUpdate(1);
      return;
    }
    onUpdate(springAt(stiffness, ratio, t));
    frame = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(frame);
}

// Draws one of the browser's Material 3 Expressive shapes and morphs to the
// next one when `name` changes: both outlines are distances from the center
// at the same angles, so the morph is a blend of the two on a spatial spring.
export function Shape({
  name,
  className,
  style,
  spin,
  stiffness = 380,
  dampingRatio = 0.8,
}: {
  name: ShapeName;
  className?: string;
  style?: CSSProperties;
  spin?: "forward" | "reverse";
  stiffness?: number;
  dampingRatio?: number;
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const current = useRef<number[]>([...SHAPES[name]]);
  const shown = useRef<ShapeName>(name);

  useEffect(() => {
    if (shown.current === name) return;
    shown.current = name;
    const from = [...current.current];
    const to = SHAPES[name];
    const apply = (t: number) => {
      for (let k = 0; k < SHAPE_STEPS; k++) {
        current.current[k] = from[k] + (to[k] - from[k]) * t;
      }
      pathRef.current?.setAttribute("d", outline(current.current));
    };
    if (prefersReducedMotion()) {
      apply(1);
      return;
    }
    return runSpring(stiffness, dampingRatio, apply);
  }, [name, stiffness, dampingRatio]);

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`${spin === "forward" ? "spin-slow" : spin === "reverse" ? "spin-slow-reverse" : ""} ${className ?? ""}`}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <path ref={pathRef} d={outline(current.current)} fill="currentColor" />
    </svg>
  );
}

// A box with a shape behind its content, like the shortcut and workspace
// tiles in the browser.
export function ShapeTile({
  shape,
  className,
  shapeClassName,
  spin,
  children,
}: {
  shape: ShapeName;
  className?: string;
  shapeClassName?: string;
  spin?: "forward" | "reverse";
  children?: ReactNode;
}) {
  return (
    <span className={`relative inline-grid place-items-center ${className ?? ""}`}>
      <Shape name={shape} spin={spin} className={`absolute inset-0 h-full w-full ${shapeClassName ?? ""}`} />
      <span className="relative">{children}</span>
    </span>
  );
}

// Clip paths for content cut to a shape (photos, avatars):
// style={{ clipPath: "url(#shape-cookie9)" }}.
export function ShapeClipDefs({ names }: { names: ShapeName[] }) {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        {names.map(name => (
          <clipPath key={name} id={`shape-${name}`} clipPathUnits="objectBoundingBox">
            <path d={shapePath(name)} transform="scale(0.01)" />
          </clipPath>
        ))}
      </defs>
    </svg>
  );
}

const LOADING_SEQUENCE: ShapeName[] = ["soft-burst", "cookie9", "pentagon", "sunny", "cookie4", "gem", "flower", "clover4"];

// Material 3 Expressive loading indicator: a shape that turns and morphs.
export function LoadingIndicator({ label, size = 48, contained = false }: { label: string; size?: number; contained?: boolean }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % LOADING_SEQUENCE.length), 650);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <span
      role="progressbar"
      aria-label={label}
      className={`inline-grid place-items-center rounded-full ${contained ? "bg-primary-container text-on-primary-container" : "text-primary"}`}
      style={{ width: size, height: size }}
    >
      <Shape
        name={LOADING_SEQUENCE[index]}
        stiffness={200}
        dampingRatio={0.6}
        className="animate-[hilal-turn_4.5s_linear_infinite]"
        style={{ width: size * 0.79, height: size * 0.79 }}
      />
    </span>
  );
}
