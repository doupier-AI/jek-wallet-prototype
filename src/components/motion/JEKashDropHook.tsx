import React, { useEffect, useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { DropHookPayload } from '../../types';
import { useI18n } from '../../i18n/I18nContext';
import { JEKashBadgeCanvas } from './JEKashBadgeCanvas';
import {
  StealthApertureGlow,
  StealthCollectorBack,
  StealthCollectorFront,
} from './StealthCollectorBox';

export interface DropHookConfig {
  /** Short spawn distance in px right above stealth box opening (never top of screen) */
  dropDistancePx: number;
  /** Organic initial rotation in degrees */
  startRotateDeg: number;
  /** Organic mid-arc counter-rotation in degrees */
  midRotateDeg: number;
  /** Settling entry angle in degrees */
  endRotateDeg: number;
  /** Badge descent duration into the aperture in ms */
  dropDurationMs: number;
  /** Delay before aperture glow & value readout spring in (ms) */
  bloomDelayMs: number;
  /** Total choreographed drop-into-glow-and-readout duration (< 1000ms) */
  totalDurationMs: number;
  /** Brief calm hold after completion before auto-dismissing (ms) */
  holdDurationMs: number;
  /** Near-opaque black focus scrim opacity (0.5..0.98) */
  scrimOpacity: number;
  /** Stealth box faint contour visibility multiplier (0.2..2.0) */
  boxRimOpacity: number;
  /** Restrained acid-lime inner aperture glow multiplier (0.2..2.0) */
  glowIntensity: number;
  /** Subtle tactile downward recoil of stealth box upon badge entry (px) */
  recoilPx: number;
}

export const DEFAULT_DROP_HOOK_CONFIG: DropHookConfig = {
  dropDistancePx: 82,
  startRotateDeg: -14,
  midRotateDeg: 4.2,
  endRotateDeg: -2.2,
  dropDurationMs: 600,
  bloomDelayMs: 540,
  totalDurationMs: 920,
  holdDurationMs: 640,
  scrimOpacity: 0.92,
  boxRimOpacity: 1.0,
  glowIntensity: 1.0,
  recoilPx: 2.8,
};

export interface JEKashDropHookProps {
  payload: DropHookPayload | null;
  onComplete: () => void;
  /** Optional partial tuning overrides */
  config?: Partial<DropHookConfig>;
  /** When true (Component Lab), skips auto-dismissing if desired */
  autoDismiss?: boolean;
}

/**
 * MODULE 3: Standalone `<1s` JEKash Drop-into-Stealth-Box Hook Component
 * Orchestrates:
 * - Near-opaque blurred black focus scrim (0–110ms)
 * - Short-distance organic curved drop + natural 3D rotation of the Official Ref-1 JEKash badge
 * - Genuine aperture clipping behind <StealthCollectorFront>'s razor horizontal lip
 * - Tactile box recoil + restrained soft acid-lime inner glow + tabular value readout (< 1.0s)
 */
export const JEKashDropHook: React.FC<JEKashDropHookProps> = ({
  payload,
  onComplete,
  config,
  autoDismiss = true,
}) => {
  const { t } = useI18n();
  const prefersReduced = useReducedMotion() ?? false;

  const cfg: DropHookConfig = useMemo(
    () => ({ ...DEFAULT_DROP_HOOK_CONFIG, ...config }),
    [config]
  );

  useEffect(() => {
    if (!payload || !autoDismiss) return;
    const totalMs = prefersReduced
      ? 1100
      : Math.max(600, cfg.totalDurationMs + cfg.holdDurationMs);
    const timer = window.setTimeout(() => {
      onComplete();
    }, totalMs);
    return () => window.clearTimeout(timer);
  }, [payload, onComplete, prefersReduced, autoDismiss, cfg.totalDurationMs, cfg.holdDurationMs]);

  const dropSec = Math.max(0.25, cfg.dropDurationMs / 1000);
  const totalSec = Math.max(0.45, cfg.totalDurationMs / 1000);
  const bloomDelaySec = Math.min(totalSec * 0.85, Math.max(0.15, cfg.bloomDelayMs / 1000));

  // Compute spawn Y inside the 192px clipping window right above the front lip horizon (y=192)
  // Entry fully hidden behind lip is at y=178; spawn sits `dropDistancePx` higher above aperture lip
  const entryLipY = 98;
  const startY = Math.max(-24, entryLipY - cfg.dropDistancePx);
  const peakPopY = startY + Math.round(cfg.dropDistancePx * 0.14);
  const midY = startY + Math.round(cfg.dropDistancePx * 0.82);
  const endY = 180;

  const scrimCenter = Math.max(0.4, Math.min(0.98, cfg.scrimOpacity - 0.02));
  const scrimMid = Math.max(0.45, Math.min(0.99, cfg.scrimOpacity + 0.03));
  const scrimEdge = Math.min(0.99, cfg.scrimOpacity + 0.06);

  return (
    <AnimatePresence>
      {payload && (
        <motion.div
          key={payload.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.11, ease: 'easeOut' }}
          onClick={onComplete}
          role="dialog"
          aria-live="polite"
          aria-label={`JEKash earned ${payload.displayAmount}`}
          className="absolute inset-0 z-50 flex cursor-pointer select-none flex-col items-center justify-center"
          style={{
            background: `radial-gradient(ellipse 84% 62% at 50% 48%, rgba(4, 5, 4, ${scrimCenter}) 0%, rgba(3, 4, 3, ${scrimMid}) 72%, rgba(2, 3, 2, ${scrimEdge}) 100%)`,
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          {/* Central Stage positioned slightly below vertical center */}
          <div className="relative flex flex-col items-center" style={{ marginTop: 22 }}>
            <motion.div
              className="relative flex flex-col items-center"
              style={{ width: 280, height: 220 }}
              initial={{ y: 0 }}
              animate={prefersReduced ? { y: 0 } : { y: [0, 0, cfg.recoilPx, -0.5, 0] }}
              transition={{
                duration: totalSec,
                times: [0, 0.56, 0.68, 0.82, 1],
                ease: 'easeOut',
              }}
            >
              {/* Restrained soft acid-lime inner glow + aperture lip bloom */}
              <StealthApertureGlow
                glowIntensity={cfg.glowIntensity}
                bloomDelaySec={bloomDelaySec}
                totalDurationSec={totalSec}
                reducedMotion={prefersReduced}
              />

              {/* Subtle vertical descent slipstream trails */}
              {!prefersReduced && (
                <motion.div
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2"
                  style={{ top: -36, width: 120, height: 84, zIndex: 8 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.72, 0.4, 0] }}
                  transition={{ duration: dropSec, times: [0, 0.25, 0.7, 1], ease: 'easeOut' }}
                >
                  <div
                    className="absolute bottom-0 left-[22px] h-[54px] w-[1.5px] rounded-full"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(200,255,46,0) 0%, rgba(214,255,92,0.26) 100%)',
                    }}
                  />
                  <div
                    className="absolute bottom-0 left-[59px] h-[74px] w-[2px] rounded-full"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(200,255,46,0) 0%, rgba(214,255,92,0.34) 100%)',
                    }}
                  />
                  <div
                    className="absolute bottom-0 right-[22px] h-[46px] w-[1.5px] rounded-full"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(200,255,46,0) 0%, rgba(214,255,92,0.22) 100%)',
                    }}
                  />
                </motion.div>
              )}

              {/* Layer 1 (Back): Rear stealth deck & recessed dark throat */}
              <div className="pointer-events-none absolute left-0 top-[62px] z-[10]">
                <StealthCollectorBack
                  boxRimOpacity={cfg.boxRimOpacity}
                  glowIntensity={cfg.glowIntensity}
                />
              </div>

              {/* Layer 2 (Middle — clipped right at front lip horizon so badge drops INSIDE!) */}
              <div
                className="pointer-events-none absolute inset-x-0 top-[-94px] z-[20] flex justify-center overflow-hidden"
                style={{ height: 192, perspective: 620 }}
              >
                <motion.div
                  style={{
                    transformStyle: 'preserve-3d',
                    filter:
                      'drop-shadow(0 20px 26px rgba(0,0,0,0.86)) drop-shadow(0 8px 20px rgba(196,252,22,0.16))',
                  }}
                  initial={
                    prefersReduced
                      ? { y: 42, scale: 0.94, rotate: -6, opacity: 0 }
                      : {
                          y: startY,
                          x: -6,
                          scale: 0.74,
                          rotate: cfg.startRotateDeg,
                          rotateX: 18,
                          rotateY: -12,
                          opacity: 0,
                        }
                  }
                  animate={
                    prefersReduced
                      ? { y: 124, scale: 0.9, rotate: -2, opacity: [0, 1, 0] }
                      : {
                          y: [startY, peakPopY, midY, endY],
                          x: [-6, -2, 3, 0],
                          scale: [0.74, 1.03, 0.97, 0.88],
                          rotate: [
                            cfg.startRotateDeg,
                            cfg.startRotateDeg * 0.52,
                            cfg.midRotateDeg,
                            cfg.endRotateDeg,
                          ],
                          rotateX: [18, 6, -9, 3],
                          rotateY: [-12, 5, -4, 0],
                          opacity: [0, 1, 1, 0.95],
                        }
                  }
                  transition={{
                    duration: dropSec,
                    delay: 0.05,
                    times: [0, 0.28, 0.66, 1],
                    ease: [0.34, 0.04, 0.66, 0.98],
                  }}
                >
                  <JEKashBadgeCanvas width={178} height={128} heroLighting />
                </motion.div>
              </div>

              {/* Layer 3 (Front): Stealth matte-black box facade + razor front horizontal lip */}
              <div className="pointer-events-none absolute left-0 top-[80px] z-[30]">
                <StealthCollectorFront
                  boxRimOpacity={cfg.boxRimOpacity}
                  glowIntensity={cfg.glowIntensity}
                />
              </div>
            </motion.div>

            {/* Crisp Tabular Value Readout Directly Below Stealth Box */}
            <motion.div
              className="mt-1 flex flex-col items-center gap-2 text-center"
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                delay: prefersReduced ? 0.1 : bloomDelaySec,
                type: 'spring',
                stiffness: 360,
                damping: 26,
              }}
            >
              <div
                className="font-display text-[38px] font-bold leading-none tracking-[-0.04em] text-[#F6F9F4] tabular-nums"
                style={{ textShadow: '0 4px 24px rgba(200, 255, 46, 0.16)' }}
              >
                <span className="mr-[1px] text-[#C8FF2E]">+</span>
                {payload.displayAmount}
              </div>
              <div className="text-[12.5px] font-medium tracking-[0.005em] text-[#BEC6BA]/70">
                {payload.merchantKey
                  ? payload.currency === 'JPY'
                    ? t.dropCaptionJpy(
                        t.merchants[payload.merchantKey].short,
                        payload.hkdEq ?? 'HK$1.54'
                      )
                    : t.dropCaptionHkd(t.merchants[payload.merchantKey].short)
                  : payload.caption}
              </div>
            </motion.div>
          </div>

          {autoDismiss && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.38 }}
              transition={{ delay: Math.min(0.85, totalSec), duration: 0.25 }}
              className="absolute bottom-9 font-mono text-[10px] tracking-[0.08em] text-[#A2AA9E]"
            >
              {t.tapToContinue}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
