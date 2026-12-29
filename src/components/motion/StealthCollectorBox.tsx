import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export interface StealthCollectorProps {
  /** Multiplier controlling how discernible the ultra-faint matte-black box contour is (0.2..2.0) */
  boxRimOpacity: number;
  /** Multiplier controlling restrained acid-lime aperture inner glow intensity (0.2..2.0) */
  glowIntensity: number;
}

/**
 * Rear half of the stealth black-on-black collector vault (top perspective lip + dark aperture throat).
 * Layered BEHIND the dropping Ref-1 JEKash badge.
 */
export const StealthCollectorBack: React.FC<StealthCollectorProps> = ({
  boxRimOpacity,
  glowIntensity,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 560;
    const H = 120;
    canvas.width = W;
    canvas.height = H;
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const topY = 44;
    const boxW = 392;
    const leftX = cx - boxW / 2;
    const rightX = cx + boxW / 2;
    const rim = Math.max(0, Math.min(2.2, boxRimOpacity));
    const glow = Math.max(0, Math.min(2.2, glowIntensity));

    // Top perspective stealth deck lip
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leftX + 34, topY);
    ctx.lineTo(rightX - 34, topY);
    ctx.quadraticCurveTo(rightX - 10, topY, rightX - 2, topY + 22);
    ctx.lineTo(rightX - 2, topY + 34);
    ctx.lineTo(leftX + 2, topY + 34);
    ctx.lineTo(leftX + 2, topY + 22);
    ctx.quadraticCurveTo(leftX + 10, topY, leftX + 34, topY);
    ctx.closePath();

    const deckGrad = ctx.createLinearGradient(0, topY, 0, topY + 34);
    deckGrad.addColorStop(0.0, `rgba(22, 26, 21, ${Math.min(0.95, 0.72 * rim)})`);
    deckGrad.addColorStop(0.55, 'rgba(11, 13, 10, 0.94)');
    deckGrad.addColorStop(1.0, 'rgba(16, 19, 15, 0.92)');
    ctx.fillStyle = deckGrad;
    ctx.fill();
    ctx.restore();

    // Recessed pitch-black horizontal drop aperture slot
    const slotW = 304;
    const slotH = 18;
    const slotX = cx - slotW / 2;
    const slotY = topY + 9;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(slotX, slotY, slotW, slotH, 9);
    ctx.fillStyle = '#020302';
    ctx.fill();

    // Restrained interior aperture illumination
    ctx.clip();
    const slotGlow = ctx.createRadialGradient(cx, slotY + 2, 8, cx, slotY + 8, 138);
    slotGlow.addColorStop(0.0, `rgba(204, 255, 52, ${Math.min(0.85, 0.36 * glow)})`);
    slotGlow.addColorStop(0.45, `rgba(190, 248, 30, ${Math.min(0.45, 0.12 * glow)})`);
    slotGlow.addColorStop(1.0, 'rgba(0, 0, 0, 0.00)');
    ctx.fillStyle = slotGlow;
    ctx.fillRect(slotX, slotY, slotW, slotH);
    ctx.restore();

    // Whisper-faint back opening rim hairline
    ctx.save();
    const backRimGrad = ctx.createLinearGradient(leftX + 36, 0, rightX - 36, 0);
    backRimGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.00)');
    backRimGrad.addColorStop(0.24, `rgba(180, 194, 174, ${Math.min(0.5, 0.1 * rim)})`);
    backRimGrad.addColorStop(0.5, `rgba(204, 255, 76, ${Math.min(0.75, 0.24 * rim)})`);
    backRimGrad.addColorStop(0.76, `rgba(180, 194, 174, ${Math.min(0.5, 0.1 * rim)})`);
    backRimGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.00)');
    ctx.beginPath();
    ctx.moveTo(leftX + 38, topY + 1);
    ctx.lineTo(rightX - 38, topY + 1);
    ctx.strokeStyle = backRimGrad;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }, [boxRimOpacity, glowIntensity]);

  return <canvas ref={ref} style={{ width: 280, height: 60 }} className="block" />;
};

/**
 * Front half of the stealth black-on-black collector vault (matte facade + razor front lip).
 * Layered IN FRONT of the dropping badge so the badge genuinely clips INSIDE the slot.
 */
export const StealthCollectorFront: React.FC<StealthCollectorProps> = ({
  boxRimOpacity,
  glowIntensity,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 560;
    const H = 240;
    canvas.width = W;
    canvas.height = H;
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const lipY = 18;
    const boxW = 392;
    const leftX = cx - boxW / 2;
    const rightX = cx + boxW / 2;
    const botY = 232;
    const rim = Math.max(0, Math.min(2.2, boxRimOpacity));
    const glow = Math.max(0, Math.min(2.2, glowIntensity));

    // Matte-black front facade fading invisibly into black focus scrim
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leftX + 14, lipY);
    ctx.lineTo(rightX - 14, lipY);
    ctx.quadraticCurveTo(rightX, lipY, rightX, lipY + 20);
    ctx.lineTo(rightX, botY);
    ctx.lineTo(leftX, botY);
    ctx.lineTo(leftX, lipY + 20);
    ctx.quadraticCurveTo(leftX, lipY, leftX + 14, lipY);
    ctx.closePath();

    const bodyFade = ctx.createLinearGradient(0, lipY, 0, botY - 12);
    bodyFade.addColorStop(0.0, 'rgba(13, 15, 12, 0.99)');
    bodyFade.addColorStop(0.28, 'rgba(8, 10, 8, 0.97)');
    bodyFade.addColorStop(0.68, 'rgba(4, 5, 4, 0.85)');
    bodyFade.addColorStop(1.0, 'rgba(3, 4, 3, 0.00)');
    ctx.fillStyle = bodyFade;
    ctx.fill();

    const sideEdge = ctx.createLinearGradient(0, lipY + 4, 0, lipY + 120);
    sideEdge.addColorStop(0.0, `rgba(255, 255, 255, ${Math.min(0.28, 0.055 * rim)})`);
    sideEdge.addColorStop(0.45, `rgba(255, 255, 255, ${Math.min(0.12, 0.018 * rim)})`);
    sideEdge.addColorStop(1.0, 'rgba(255, 255, 255, 0.00)');
    ctx.strokeStyle = sideEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Razor-delicate front horizontal opening lip contour
    ctx.save();
    const lipGrad = ctx.createLinearGradient(leftX + 12, 0, rightX - 12, 0);
    lipGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.00)');
    lipGrad.addColorStop(0.16, `rgba(166, 176, 162, ${Math.min(0.65, 0.16 * rim)})`);
    lipGrad.addColorStop(0.36, `rgba(206, 224, 194, ${Math.min(0.85, 0.34 * rim)})`);
    lipGrad.addColorStop(0.5, `rgba(224, 255, 138, ${Math.min(0.95, 0.6 * rim)})`);
    lipGrad.addColorStop(0.64, `rgba(206, 224, 194, ${Math.min(0.85, 0.34 * rim)})`);
    lipGrad.addColorStop(0.84, `rgba(166, 176, 162, ${Math.min(0.65, 0.16 * rim)})`);
    lipGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.00)');

    ctx.beginPath();
    ctx.moveTo(leftX + 16, lipY);
    ctx.lineTo(rightX - 16, lipY);
    ctx.strokeStyle = lipGrad;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Soft downward rim wash directly below lip
    const lipReflection = ctx.createRadialGradient(cx, lipY + 4, 6, cx, lipY + 20, 148);
    lipReflection.addColorStop(0.0, `rgba(200, 255, 46, ${Math.min(0.32, 0.09 * glow)})`);
    lipReflection.addColorStop(0.55, `rgba(200, 255, 46, ${Math.min(0.1, 0.02 * glow)})`);
    lipReflection.addColorStop(1.0, 'rgba(0, 0, 0, 0.00)');
    ctx.fillStyle = lipReflection;
    ctx.fillRect(leftX, lipY + 1, boxW, 74);
    ctx.restore();
  }, [boxRimOpacity, glowIntensity]);

  return <canvas ref={ref} style={{ width: 280, height: 120 }} className="block" />;
};

/**
 * Restrained acid-lime aperture glow bloom triggered as the badge enters the collector slot.
 */
export const StealthApertureGlow: React.FC<{
  glowIntensity: number;
  bloomDelaySec: number;
  totalDurationSec: number;
  reducedMotion: boolean;
}> = ({ glowIntensity, bloomDelaySec, totalDurationSec, reducedMotion }) => {
  const g = Math.max(0.05, Math.min(2.2, glowIntensity));
  const peakTime = Math.min(0.78, Math.max(0.35, bloomDelaySec / Math.max(0.35, totalDurationSec)));

  return (
    <>
      {/* Broad restrained upward aperture aura */}
      <motion.div
        className="pointer-events-none absolute left-1/2 -translate-x-1/2"
        style={{
          top: 38,
          width: 240,
          height: 96,
          background: `radial-gradient(ellipse 56% 52% at 50% 66%, rgba(200, 255, 46, ${Math.min(
            0.72,
            0.34 * g
          )}) 0%, rgba(190, 248, 32, ${Math.min(0.32, 0.12 * g)}) 44%, rgba(180, 240, 20, 0) 76%)`,
          filter: 'blur(8px)',
          zIndex: 5,
        }}
        initial={{ opacity: 0.08, scale: 0.84 }}
        animate={
          reducedMotion
            ? { opacity: 0.65, scale: 1 }
            : { opacity: [0.08, 0.16, 1.0, 0.62], scale: [0.84, 0.92, 1.08, 1.0] }
        }
        transition={{
          duration: totalDurationSec,
          times: [0, Math.max(0.2, peakTime - 0.14), peakTime, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
      />

      {/* Focused tight rim bloom right along the razor horizontal slot lip */}
      <motion.div
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full"
        style={{
          top: 88,
          width: 164,
          height: 18,
          background: `radial-gradient(ellipse at center, rgba(206, 255, 62, ${Math.min(
            0.9,
            0.5 * g
          )}) 0%, rgba(196, 255, 36, ${Math.min(0.35, 0.14 * g)}) 56%, rgba(0,0,0,0) 100%)`,
          filter: 'blur(4px)',
          zIndex: 35,
        }}
        initial={{ opacity: 0, scaleX: 0.65 }}
        animate={
          reducedMotion
            ? { opacity: 0.72, scaleX: 1 }
            : { opacity: [0, 0.1, 0.95, 0.48], scaleX: [0.65, 0.78, 1.12, 1.0] }
        }
        transition={{
          duration: totalDurationSec,
          times: [0, Math.max(0.22, peakTime - 0.12), peakTime, 1],
          ease: 'easeOut',
        }}
      />
    </>
  );
};
