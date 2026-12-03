"use client";

/**
 * HeroScrollInto — a scroll-driven "camera push-in" for a full-viewport hero.
 *
 * How the scroll logic works
 * --------------------------
 *  ┌─ track (.hero-scroll-track) ─────────────────────────┐
 *  │  ┌─ stage (.hero-scroll-stage, sticky, 100svh) ────┐  │  ← pinned while the
 *  │  │  camera (scale 1 → 1.05)                         │  │    user scrolls the
 *  │  │    background slot / <HeroScrollLayer> children │  │    extra "pin
 *  │  │  vignette + ambient glow overlays                │  │    distance"
 *  │  └──────────────────────────────────────────────────┘  │
 *  │  … pin distance (default 60vh) …                      │
 *  └────────────────────────────────────────────────────────┘
 *
 *  - The track is taller than the stage by `pinDistance`. While the user
 *    scrolls through that extra distance, the stage stays stuck to the top
 *    (CSS `position: sticky`), so scrolling feels like moving *into* the hero
 *    rather than past it.
 *  - `progress` (0 → 1) = how far the user has scrolled through the pin
 *    distance. It is a MotionValue derived from window scrollY, so every
 *    animated property updates on Framer Motion's rAF loop without React
 *    re-renders, and it naturally reverses when scrolling back up.
 *  - Once progress hits 1 the stage un-sticks and scrolls away normally;
 *    `exitProgress` (0 → 1) then tracks the hero leaving the viewport.
 *  - Pinning is enabled purely in CSS (globals.css) on large, tall-enough
 *    viewports with motion allowed. On phones/tablets, where the stacked hero
 *    is taller than one screen, the hero is not pinned; progress is then
 *    mapped over the first half of the hero's height so the same layered
 *    effect plays as it scrolls naturally.
 *  - With `prefers-reduced-motion: reduce`, nothing is pinned and every layer
 *    renders in its final, static state.
 *
 * Only transforms and opacity are animated (compositor-only properties), and
 * the layout box of the track never changes after mount, so there are no
 * layout shifts.
 */

import React, {
  createContext,
  useContext,
  useLayoutEffect,
  useEffect,
  useMemo,
  useRef,
} from "react";
import {
  motion,
  MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

// useLayoutEffect warns during SSR; fall back to useEffect on the server.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type HeroScrollContextValue = {
  /** 0 → 1 while entering the hero (pinned phase). */
  progress: MotionValue<number>;
  /** 0 → 1 while the hero scrolls out of the viewport after the intro. */
  exitProgress: MotionValue<number>;
  /** True when the user prefers reduced motion — layers render statically. */
  reduced: boolean;
};

const HeroScrollContext = createContext<HeroScrollContextValue | null>(null);

/** Access the hero scroll progress from any descendant. Null outside a provider. */
export function useHeroScrollInto() {
  return useContext(HeroScrollContext);
}

type HeroScrollIntoProps = {
  children: React.ReactNode;
  /** Decorative layer rendered behind the content (slow parallax + fade). */
  background?: React.ReactNode;
  /** Extra scroll distance during which the hero stays pinned. CSS length. */
  pinDistance?: string;
  /** Final camera scale at the end of the intro. */
  cameraScale?: number;
  /** Smooth progress with a light spring for a more "weighted" camera. */
  smooth?: boolean;
  /** Show the edge vignette while entering. */
  vignette?: boolean;
  /** Show the ambient glow that rises with scroll. */
  glow?: boolean;
  className?: string;
  id?: string;
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function HeroScrollInto({
  children,
  background,
  pinDistance = "60vh",
  cameraScale = 1.05,
  smooth = true,
  vignette = true,
  glow = true,
  className,
  id,
}: HeroScrollIntoProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() ?? false;

  // Layout metrics live in a ref: they change only on resize and must never
  // trigger a React render.
  const metrics = useRef({ top: 0, pin: 1, stage: 1, pinned: false });

  const { scrollY } = useScroll();
  const rawProgress = useMotionValue(0);
  const exitProgress = useMotionValue(0);

  // Map the current scroll position onto intro / exit progress.
  const update = (y: number) => {
    const { top, pin, stage, pinned } = metrics.current;
    const scrolled = y - top;
    rawProgress.set(clamp01(scrolled / pin));
    // When pinned, the exit starts after the pin distance; when not pinned
    // the hero starts leaving immediately.
    exitProgress.set(clamp01((scrolled - (pinned ? pin : 0)) / stage));
  };

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    const measure = () => {
      const stageH = stage.offsetHeight || 1;
      const extra = track.offsetHeight - stageH;
      const pinned = extra > 1; // CSS decided to pin (see globals.css)
      metrics.current = {
        top: track.getBoundingClientRect().top + window.scrollY,
        // Unpinned (mobile/tablet): run the intro over half the hero height.
        pin: pinned ? extra : Math.max(stageH * 0.5, 1),
        stage: stageH,
        pinned,
      };
      update(window.scrollY);
    };

    measure();
    // If the page loads already scrolled (refresh / back navigation), start
    // the spring at the restored position instead of animating up to it.
    sprungRef.current?.jump(rawProgress.get());
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    ro.observe(stage);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Runs inside Framer Motion's frame loop — no React state involved.
  useMotionValueEvent(scrollY, "change", update);

  // A light, overdamped spring (no overshoot) adds camera "weight": a discrete
  // mouse-wheel notch (~18% of the intro) becomes a ~150ms glide instead of a
  // step, while continuous trackpad input passes through almost unchanged.
  const sprung = useSpring(rawProgress, {
    stiffness: 220,
    damping: 32,
    mass: 0.4,
    restDelta: 0.0005,
  });
  const sprungRef = useRef(sprung);
  const progress = smooth ? sprung : rawProgress;

  // Stage-level effects.
  const camera = useTransform(progress, [0, 1], [1, cameraScale]);
  // Overlays fade back out as the hero is released, so the clipped stage edge
  // never shows up as a hard seam against the next section.
  const vignetteOpacity = useTransform(
    [progress, exitProgress] as MotionValue<number>[],
    ([p, e]: number[]) => p * (1 - clamp01(e * 2.5))
  );
  const glowY = useTransform(progress, [0, 1], ["25%", "0%"]);
  const glowOpacity = useTransform(
    [progress, exitProgress] as MotionValue<number>[],
    ([p, e]: number[]) => Math.min(p * 1.4, 1) * 0.7 * (1 - clamp01(e * 2.5))
  );
  const glowScale = useTransform(progress, [0, 1], [0.9, 1.08]);

  const ctx = useMemo<HeroScrollContextValue>(
    () => ({ progress, exitProgress, reduced }),
    [progress, exitProgress, reduced]
  );

  return (
    <HeroScrollContext.Provider value={ctx}>
      <div
        ref={trackRef}
        id={id}
        className={cn("hero-scroll-track", className)}
        style={{ "--hero-pin-distance": pinDistance } as React.CSSProperties}
      >
        <div ref={stageRef} className="hero-scroll-stage">
          {/* Camera: the whole scene pushes in from the center. */}
          <motion.div
            className="relative h-full w-full origin-center"
            style={
              reduced
                ? undefined
                : { scale: camera, willChange: "transform" }
            }
          >
            {background && (
              // The bottom is feathered so an opaque background dissolves into
              // the next section on release instead of ending in a hard edge.
              <HeroScrollLayer
                depth="background"
                className="pointer-events-none absolute inset-0 z-0 [mask-image:linear-gradient(to_bottom,black_72%,transparent)] [-webkit-mask-image:linear-gradient(to_bottom,black_72%,transparent)]"
              >
                {background}
              </HeroScrollLayer>
            )}
            <div className="relative z-10 h-full w-full">{children}</div>
          </motion.div>

          {!reduced && glow && (
            // Ambient glow that rises toward the center as you enter.
            // Blur is static (painted once); only transform/opacity animate.
            <motion.div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 z-20 -ml-[30vmax] -mt-[30vmax] h-[60vmax] w-[60vmax] rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.18)_0%,rgba(147,51,234,0.08)_40%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(99,102,241,0.22)_0%,rgba(147,51,234,0.1)_40%,transparent_70%)]"
              style={{
                y: glowY,
                scale: glowScale,
                opacity: glowOpacity,
                willChange: "transform, opacity",
              }}
            />
          )}

          {!reduced && vignette && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(15,23,42,0.06)_100%)] dark:bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.35)_100%)]"
              style={{ opacity: vignetteOpacity, willChange: "opacity" }}
            />
          )}
        </div>
      </div>
    </HeroScrollContext.Provider>
  );
}

/**
 * Depth presets. Every layer sits inside the camera (1 → 1.05), so each
 * preset's scale is relative to it. What sells "moving into" the scene is the
 * *difference* between layers, like a real dolly shot: near things grow more
 * than far things. Net on-screen scale at the end of the intro:
 *  - background ≈ 1.01  (far: barely grows, drifts slowly, dims)
 *  - content    ≈ 1.025 (mid: settles into focus, stays framed and centered)
 *  - foreground ≈ 1.045 (near: grows the most and lifts toward the viewer)
 * Keeping content near 1.0 stops the text from sliding off the edges, so the
 * effect reads as a camera move, not as zooming the page.
 */
const DEPTHS = {
  background: {
    y: ["0%", "-1.5%"],
    scale: [1, 0.962],
    opacity: [1, 0.6],
  },
  content: {
    y: [12, 0],
    scale: [1, 0.976],
    opacity: [0.92, 1],
  },
  foreground: {
    y: [0, -10],
    scale: [1, 0.995],
    opacity: [1, 1],
  },
} as const;

export type HeroScrollDepth = keyof typeof DEPTHS;

type HeroScrollLayerProps = {
  children: React.ReactNode;
  depth?: HeroScrollDepth;
  /** Override the starting opacity of the preset (e.g. 0 for a full fade-in). */
  opacityFrom?: number;
  className?: string;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "style" | "children">;

/**
 * A parallax layer driven by the nearest <HeroScrollInto>. Outside a provider
 * or with reduced motion it renders as a plain, untransformed div.
 */
export function HeroScrollLayer({
  children,
  depth = "content",
  opacityFrom,
  className,
  ...rest
}: HeroScrollLayerProps) {
  const ctx = useHeroScrollInto();
  const preset = DEPTHS[depth];

  // A fallback MotionValue keeps hook order stable when there is no provider.
  const fallback = useMotionValue(1);
  const p = ctx?.progress ?? fallback;

  const y = useTransform(p, [0, 1], preset.y as unknown as number[]);
  const scale = useTransform(p, [0, 1], preset.scale as unknown as number[]);
  const opacity = useTransform(p, [0, 1], [
    opacityFrom ?? preset.opacity[0],
    preset.opacity[1],
  ]);

  if (!ctx || ctx.reduced) {
    return (
      <div className={className} {...rest}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      style={{ y, scale, opacity, willChange: "transform, opacity" }}
      {...(rest as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}
