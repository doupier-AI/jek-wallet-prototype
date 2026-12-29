import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import type { CardParallaxSlots } from './CardFaces';

export interface MetallicGlareConfig {
  /** Maximum 3D rotation on X/Y axes in degrees */
  maxTiltDeg: number;
  /** Subtle inner foreground parallax offset in px */
  parallaxDepthPx: number;
  /** Pointer follow spring stiffness */
  springStiffness: number;
  /** Pointer follow spring damping */
  springDamping: number;
  /** Peak opacity of the metallic studio light bar (0..1.4) */
  glareOpacity: number;
  /** Diagonal studio strip light angle in degrees (110 = 20deg off-vertical Stringers DIR) */
  glareAngleDeg: number;
  /** Optical travel multiplier relative to card tilt (1.0 = authentic 2x reflection rate) */
  glareVelocityMult: number;
}

export const DEFAULT_METALLIC_GLARE_CONFIG: MetallicGlareConfig = {
  maxTiltDeg: 10.5,
  parallaxDepthPx: 5.5,
  springStiffness: 280,
  springDamping: 26,
  glareOpacity: 0.94,
  glareAngleDeg: 110,
  glareVelocityMult: 1.0,
};

export interface MetallicCardSurfaceProps {
  /** Render-prop receives GPU parallax MotionValues, or pass static ReactNode */
  children: React.ReactNode | ((parallax: CardParallaxSlots) => React.ReactNode);
  /** Increment to fire an automated studio metallic glare sweep flick */
  glarePulseKey?: number | string;
  /** Optional partial tuning overrides */
  config?: Partial<MetallicGlareConfig>;
  /** Disable pointer tilt when card is resting behind the active card */
  interactive?: boolean;
  className?: string;
}

/**
 * MODULE 1: Standalone Card 3D Parallax & Metallic Glare (`metallic-glare-sweep`)
 * Completely decoupled from card stacking/switching.
 * Drives 60fps GPU-accelerated 3D tilt, inner layer depth parallax, diagonal studio strip glare,
 * companion specular streak, and top-rim catchlight starburst via Framer MotionValues.
 */
export const MetallicCardSurface: React.FC<MetallicCardSurfaceProps> = ({
  children,
  glarePulseKey = 0,
  config,
  interactive = true,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const boundsRef = useRef<HTMLDivElement | null>(null);
  const [pointerActive, setPointerActive] = useState(false);

  const cfg: MetallicGlareConfig = useMemo(
    () => ({ ...DEFAULT_METALLIC_GLARE_CONFIG, ...config }),
    [config]
  );

  // Normalized pointer tilt [-1, 1]
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  // Automated glare sweep coordinate [-1.18 -> 0.86 -> -0.14]
  const autoSweep = useMotionValue(-0.16);
  const sweepAlpha = useMotionValue(cfg.glareOpacity * 0.52);

  const springTiltX = useSpring(rawTiltX, {
    stiffness: cfg.springStiffness,
    damping: cfg.springDamping,
    mass: 0.65,
  });
  const springTiltY = useSpring(rawTiltY, {
    stiffness: cfg.springStiffness,
    damping: cfg.springDamping,
    mass: 0.65,
  });

  // 3D rotation & dynamic cast shadow
  const rotateY = useTransform(springTiltX, (v) => v * cfg.maxTiltDeg);
  const rotateX = useTransform(springTiltY, (v) => -v * (cfg.maxTiltDeg * 0.82));
  const shadowX = useTransform(springTiltX, (v) => -v * 14);
  const shadowY = useTransform(springTiltY, (v) => 17 - v * 7);

  // Inner-layer subtle depth parallax (wordmark, JCB, right-side chip, Platinum)
  const fgX = useTransform(springTiltX, (v) => v * cfg.parallaxDepthPx);
  const fgY = useTransform(springTiltY, (v) => v * (cfg.parallaxDepthPx * 0.72));
  const chipX = useTransform(springTiltX, (v) => v * (cfg.parallaxDepthPx * 1.38));
  const chipY = useTransform(springTiltY, (v) => v * (cfg.parallaxDepthPx * 1.0));

  // Studio strip light traveling at 2x turn rate along tilted light bar normal
  const angleRad = ((cfg.glareAngleDeg - 90) * Math.PI) / 180;
  const dirX = Math.cos(angleRad);
  const dirY = Math.sin(angleRad);

  const glarePosPct = useTransform(
    [springTiltX, springTiltY, autoSweep],
    ([tx, ty, sw]: number[]) => {
      const optical = (tx * dirX + ty * dirY) * 62 * cfg.glareVelocityMult;
      return `${50 + sw * 52 + optical}%`;
    }
  );
  const companionPosPct = useTransform(
    [springTiltX, springTiltY, autoSweep],
    ([tx, ty, sw]: number[]) => {
      const optical = (tx * dirX + ty * dirY) * 62 * cfg.glareVelocityMult;
      return `${50 + sw * 52 + optical + 13.5}%`;
    }
  );
  const rimStarX = useTransform(
    [springTiltX, autoSweep],
    ([tx, sw]: number[]) => `${50 + sw * 46 + tx * 48 * cfg.glareVelocityMult}%`
  );

  const glareBg = useMotionTemplate`linear-gradient(${cfg.glareAngleDeg}deg,
    rgba(255,255,255,0) calc(${glarePosPct} - 26%),
    rgba(248,252,246,0.10) calc(${glarePosPct} - 10%),
    rgba(255,255,255,0.32) ${glarePosPct},
    rgba(236,242,238,0.12) calc(${glarePosPct} + 8%),
    rgba(255,255,255,0) calc(${glarePosPct} + 22%),
    rgba(255,255,255,0.10) ${companionPosPct},
    rgba(255,255,255,0) calc(${companionPosPct} + 8%)
  )`;

  const topRimStarBg = useMotionTemplate`radial-gradient(ellipse 38px 4px at ${rimStarX} 0%,
    rgba(255,255,248,0.84) 0%,
    rgba(200,255,46,0.20) 48%,
    rgba(255,255,255,0) 100%
  )`;

  const dynamicShadow = useMotionTemplate`${shadowX}px ${shadowY}px 36px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.22)`;

  // Keep rest alpha synced when glareOpacity slider changes live
  useEffect(() => {
    if (!pointerActive) {
      sweepAlpha.set(cfg.glareOpacity * 0.52);
    } else {
      sweepAlpha.set(cfg.glareOpacity);
    }
  }, [cfg.glareOpacity, pointerActive, sweepAlpha]);

  // Fire automated Stringers metallic-glare-sweep flick when glarePulseKey increments
  useEffect(() => {
    if (prefersReduced || !interactive) return;
    autoSweep.set(-1.18);
    sweepAlpha.set(cfg.glareOpacity);
    const sweepCtrl = animate(autoSweep, [-1.18, 0.86, -0.14], {
      duration: 1.3,
      times: [0, 0.56, 1],
      ease: [0.22, 1, 0.36, 1],
    });
    const alphaCtrl = animate(
      sweepAlpha,
      [cfg.glareOpacity * 0.9, cfg.glareOpacity, cfg.glareOpacity * 0.52],
      {
        duration: 1.3,
        times: [0, 0.5, 1],
        ease: 'easeOut',
      }
    );
    return () => {
      sweepCtrl.stop();
      alphaCtrl.stop();
    };
  }, [glarePulseKey, interactive, prefersReduced]); // eslint-disable-line react-hooks/exhaustive-deps

  const updatePointerTilt = (clientX: number, clientY: number) => {
    if (prefersReduced || !interactive || !boundsRef.current) return;
    const rect = boundsRef.current.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
    rawTiltX.set(Math.max(-1, Math.min(1, nx)));
    rawTiltY.set(Math.max(-1, Math.min(1, ny)));
    if (!pointerActive) {
      setPointerActive(true);
      sweepAlpha.set(cfg.glareOpacity);
    }
  };

  const resetPointerTilt = () => {
    setPointerActive(false);
    rawTiltX.set(0);
    rawTiltY.set(0);
    animate(sweepAlpha, cfg.glareOpacity * 0.52, { duration: 0.42 });
  };

  const parallaxSlots: CardParallaxSlots | undefined =
    interactive && !prefersReduced ? { fgX, fgY, chipX, chipY } : undefined;

  return (
    <div style={{ perspective: 950 }} className="h-full w-full">
      <motion.div
        ref={boundsRef}
        onPointerMove={(e) => updatePointerTilt(e.clientX, e.clientY)}
        onPointerDown={(e) => updatePointerTilt(e.clientX, e.clientY)}
        onPointerLeave={resetPointerTilt}
        onPointerCancel={resetPointerTilt}
        whileHover={interactive ? { scale: 1.008 } : undefined}
        style={{
          rotateX: interactive && !prefersReduced ? rotateX : 0,
          rotateY: interactive && !prefersReduced ? rotateY : 0,
          transformStyle: 'preserve-3d',
          boxShadow: interactive ? (dynamicShadow as unknown as string) : undefined,
        }}
        className={`relative h-full w-full overflow-hidden rounded-[22px] border border-white/[0.15] ${className}`}
      >
        {/* Card Artwork Slot (receives optional GPU parallax values) */}
        {typeof children === 'function' ? children(parallaxSlots ?? {}) : children}

        {/* Specular Metallic Glare Sweep Shader Overlay */}
        {interactive && !prefersReduced && (
          <>
            <motion.div
              className="pointer-events-none absolute inset-0 z-[10] mix-blend-screen"
              style={{
                background: glareBg,
                opacity: sweepAlpha,
              }}
            />
            <motion.div
              className="pointer-events-none absolute inset-x-0 top-0 z-[11] h-3"
              style={{
                background: topRimStarBg,
                opacity: sweepAlpha,
              }}
            />
          </>
        )}
      </motion.div>
    </div>
  );
};
