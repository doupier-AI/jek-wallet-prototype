import React, { useEffect, useRef } from 'react';

export interface JEKashBadgeCanvasProps {
  /** Logical display width in px */
  width: number;
  /** Logical display height in px */
  height: number;
  /** Adds subtle upward acid-lime bounce catchlight on bottom bevel (for Drop Hook) */
  heroLighting?: boolean;
  className?: string;
}

/**
 * Exact Ref-1 Official 3D Skeuomorphic JEKash Element.
 * Supersampled Canvas PBR geometry:
 * - Matte charcoal recessed interior body
 * - Extruded glossy electric acid-lime beveled outer rim
 * - Two raised 3D acid-lime corner dots (top-left & bottom-right)
 * - Sculpted beveled stylized 'J' monogram
 * - Curled/peeled top-right acid-lime corner flap with specular fold & cast shadow
 */
export const JEKashBadgeCanvas: React.FC<JEKashBadgeCanvasProps> = ({
  width,
  height,
  heroLighting = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 2, 3);
    const backingW = Math.round(width * dpr);
    const backingH = Math.round(height * dpr);
    canvas.width = backingW;
    canvas.height = backingH;

    ctx.clearRect(0, 0, backingW, backingH);
    ctx.save();
    ctx.scale(backingW / 640, backingH / 460);

    const x0 = 96;
    const y0 = 68;
    const bw = 448;
    const bh = 324;
    const x1 = x0 + bw;
    const y1 = y0 + bh;
    const r = 74;
    const peelX = x1 - 102;
    const peelY = y0 + 102;

    const badgeOuterPath = (c: CanvasRenderingContext2D, ox = 0, oy = 0) => {
      c.beginPath();
      c.moveTo(x0 + r + ox, y0 + oy);
      c.lineTo(peelX + ox, y0 + oy);
      c.bezierCurveTo(
        peelX + 26 + ox,
        y0 + 2 + oy,
        x1 - 4 + ox,
        peelY - 36 + oy,
        x1 + ox,
        peelY + oy
      );
      c.lineTo(x1 + ox, y1 - r + oy);
      c.quadraticCurveTo(x1 + ox, y1 + oy, x1 - r + ox, y1 + oy);
      c.lineTo(x0 + r + ox, y1 + oy);
      c.quadraticCurveTo(x0 + ox, y1 + oy, x0 + ox, y1 - r + oy);
      c.lineTo(x0 + ox, y0 + r + oy);
      c.quadraticCurveTo(x0 + ox, y0 + oy, x0 + r + ox, y0 + oy);
      c.closePath();
    };

    const badgeInnerPath = (c: CanvasRenderingContext2D) => {
      const pad = 34;
      const ix0 = x0 + pad;
      const iy0 = y0 + pad;
      const ix1 = x1 - pad;
      const iy1 = y1 - pad;
      const ir = 44;
      c.beginPath();
      c.moveTo(ix0 + ir, iy0);
      c.lineTo(peelX - 6, iy0);
      c.bezierCurveTo(peelX + 18, iy0 + 12, ix1 - 10, peelY - 22, ix1, peelY + 6);
      c.lineTo(ix1, iy1 - ir);
      c.quadraticCurveTo(ix1, iy1, ix1 - ir, iy1);
      c.lineTo(ix0 + ir, iy1);
      c.quadraticCurveTo(ix0, iy1, ix0, iy1 - ir);
      c.lineTo(ix0, iy0 + ir);
      c.quadraticCurveTo(ix0, iy0, ix0 + ir, iy0);
      c.closePath();
    };

    const jGlyphPath = (c: CanvasRenderingContext2D, ox = 0, oy = 0) => {
      const cx = 316 + ox;
      const cy = 232 + oy;
      c.beginPath();
      c.moveTo(cx - 42, cy - 52);
      c.lineTo(cx - 20, cy - 92);
      c.quadraticCurveTo(cx - 16, cy - 98, cx - 8, cy - 98);
      c.lineTo(cx + 66, cy - 98);
      c.quadraticCurveTo(cx + 76, cy - 98, cx + 76, cy - 88);
      c.lineTo(cx + 76, cy + 16);
      c.bezierCurveTo(cx + 76, cy + 78, cx + 38, cy + 104, cx - 14, cy + 104);
      c.bezierCurveTo(cx - 56, cy + 104, cx - 88, cy + 82, cx - 102, cy + 48);
      c.quadraticCurveTo(cx - 105, cy + 40, cx - 98, cy + 35);
      c.lineTo(cx - 42, cy + 2);
      c.quadraticCurveTo(cx - 34, cy - 2, cx - 34, cy + 8);
      c.bezierCurveTo(cx - 36, cy + 34, cx - 22, cy + 48, cx - 4, cy + 48);
      c.bezierCurveTo(cx + 12, cy + 48, cx + 18, cy + 36, cx + 18, cy + 16);
      c.lineTo(cx + 18, cy - 46);
      c.lineTo(cx - 36, cy - 46);
      c.quadraticCurveTo(cx - 46, cy - 46, cx - 42, cy - 52);
      c.closePath();
    };

    // Layer 1: 3D extruded bottom bevel shell
    ctx.save();
    badgeOuterPath(ctx, heroLighting ? 2 : 0, heroLighting ? 13 : 10);
    if (heroLighting) {
      const extGrad = ctx.createLinearGradient(x0, y1, x1, y1);
      extGrad.addColorStop(0.0, '#628B00');
      extGrad.addColorStop(0.5, '#8CC400');
      extGrad.addColorStop(1.0, '#5A8000');
      ctx.fillStyle = extGrad;
    } else {
      ctx.fillStyle = '#6D9B00';
    }
    ctx.fill();
    ctx.restore();

    // Layer 2: Main plush electric acid-lime outer shell
    ctx.save();
    badgeOuterPath(ctx);
    const rimGrad = ctx.createLinearGradient(x0, y0, x1, y1);
    rimGrad.addColorStop(0.0, '#D9FF44');
    rimGrad.addColorStop(0.32, '#C4FA0E');
    rimGrad.addColorStop(0.72, '#B0EB00');
    rimGrad.addColorStop(1.0, '#89BC00');
    ctx.fillStyle = rimGrad;
    ctx.fill();

    ctx.clip();
    ctx.save();
    badgeOuterPath(ctx, 1, 2);
    ctx.strokeStyle = 'rgba(248, 255, 184, 0.84)';
    ctx.lineWidth = 14;
    ctx.filter = 'blur(4px)';
    ctx.stroke();
    ctx.restore();

    ctx.save();
    badgeOuterPath(ctx, -4, -6);
    ctx.strokeStyle = 'rgba(66, 98, 0, 0.54)';
    ctx.lineWidth = 16;
    ctx.filter = 'blur(5px)';
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Layer 3: Recessed matte charcoal interior body
    ctx.save();
    badgeInnerPath(ctx);
    const bodyGrad = ctx.createLinearGradient(x0, y0, x1, y1);
    bodyGrad.addColorStop(0.0, '#252729');
    bodyGrad.addColorStop(0.52, '#1D1F21');
    bodyGrad.addColorStop(1.0, '#151719');
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    ctx.clip();
    ctx.save();
    badgeInnerPath(ctx);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.88)';
    ctx.lineWidth = 20;
    ctx.filter = 'blur(7.5px)';
    ctx.stroke();
    ctx.restore();

    if (heroLighting) {
      ctx.save();
      const innerBounce = ctx.createRadialGradient(320, y1 - 24, 10, 320, y1 - 20, 210);
      innerBounce.addColorStop(0, 'rgba(200, 255, 46, 0.14)');
      innerBounce.addColorStop(1, 'rgba(200, 255, 46, 0)');
      ctx.fillStyle = innerBounce;
      ctx.fillRect(x0, y0, bw, bh);
      ctx.restore();
    } else {
      ctx.save();
      badgeInnerPath(ctx);
      ctx.strokeStyle = 'rgba(186, 248, 12, 0.14)';
      ctx.lineWidth = 6;
      ctx.filter = 'blur(3px)';
      ctx.stroke();
      ctx.restore();
    }

    // Layer 4: Two raised 3D acid-lime corner dots
    const dots = [
      { x: x0 + 76, y: y0 + 78, rad: 22 },
      { x: x1 - 74, y: y1 - 74, rad: 22 },
    ];
    dots.forEach((dot) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(dot.x + 3, dot.y + 8, dot.rad, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.filter = 'blur(5.5px)';
      ctx.fill();
      ctx.restore();

      const dg = ctx.createRadialGradient(dot.x - 6, dot.y - 7, 2, dot.x, dot.y, dot.rad);
      dg.addColorStop(0.0, '#EEFF84');
      dg.addColorStop(0.35, '#C8FD16');
      dg.addColorStop(0.82, '#A7DF00');
      dg.addColorStop(1.0, '#78A600');
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.rad, 0, Math.PI * 2);
      ctx.fillStyle = dg;
      ctx.fill();
    });

    // Layer 5: Sculpted 3D beveled acid-lime stylized 'J'
    ctx.save();
    jGlyphPath(ctx, 4, 12);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.filter = 'blur(9px)';
    ctx.fill();
    ctx.restore();

    jGlyphPath(ctx, 0, 7);
    ctx.fillStyle = '#73A200';
    ctx.fill();

    ctx.save();
    jGlyphPath(ctx, 0, 0);
    const jGrad = ctx.createLinearGradient(218, 128, 392, 332);
    jGrad.addColorStop(0.0, '#E7FF6C');
    jGrad.addColorStop(0.3, '#C7FC14');
    jGrad.addColorStop(0.75, '#B0E800');
    jGrad.addColorStop(1.0, '#8EC200');
    ctx.fillStyle = jGrad;
    ctx.fill();

    ctx.clip();
    ctx.save();
    jGlyphPath(ctx, 2, 3);
    ctx.strokeStyle = 'rgba(250, 255, 200, 0.76)';
    ctx.lineWidth = 8.5;
    ctx.filter = 'blur(2.5px)';
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Shadow cast beneath curled top-right corner onto interior charcoal
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(peelX - 26, y0 + 22);
    ctx.bezierCurveTo(peelX - 8, y0 + 100, x1 - 46, peelY + 38, x1 + 8, peelY + 42);
    ctx.lineTo(x1 + 12, y0 - 12);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.filter = 'blur(12px)';
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // Layer 6: Cast shadow onto right lime rim beneath curled flap
    ctx.save();
    badgeOuterPath(ctx);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(x1 - 44, peelY - 12);
    ctx.lineTo(x1 + 12, peelY - 12);
    ctx.lineTo(x1 + 12, peelY + 46);
    ctx.lineTo(x1 - 44, peelY + 26);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.66)';
    ctx.filter = 'blur(8.5px)';
    ctx.fill();
    ctx.restore();

    // Layer 7: Iconic curled/peeled top-right acid-lime corner flap
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(peelX - 16, y0);
    ctx.bezierCurveTo(peelX + 18, y0, peelX + 38, y0 + 10, x1 - 30, y0 + 50);
    ctx.bezierCurveTo(x1 - 8, y0 + 74, x1 + 2, peelY - 4, x1, peelY + 14);
    ctx.bezierCurveTo(x1 - 22, peelY - 2, x1 - 74, y0 + 108, x1 - 92, y0 + 82);
    ctx.bezierCurveTo(x1 - 104, y0 + 62, x1 - 92, y0 + 14, peelX - 16, y0);
    ctx.closePath();

    const foldGrad = ctx.createLinearGradient(x1 - 98, y0 + 84, x1 - 26, y0 + 18);
    foldGrad.addColorStop(0.0, '#70A000');
    foldGrad.addColorStop(0.24, '#B7F004');
    foldGrad.addColorStop(0.52, '#F0FF8E');
    foldGrad.addColorStop(0.74, '#C6FC14');
    foldGrad.addColorStop(0.92, '#7BAE00');
    foldGrad.addColorStop(1.0, '#4B6C00');
    ctx.fillStyle = foldGrad;
    ctx.fill();

    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(peelX + 4, y0 + 10);
    ctx.bezierCurveTo(peelX + 12, y0 + 46, x1 - 48, y0 + 82, x1 - 6, peelY + 2);
    ctx.strokeStyle = 'rgba(255, 255, 224, 0.78)';
    ctx.lineWidth = 10;
    ctx.filter = 'blur(4px)';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x1 - 88, y0 + 78);
    ctx.bezierCurveTo(x1 - 60, y0 + 102, x1 - 22, peelY - 4, x1 + 2, peelY + 12);
    ctx.strokeStyle = 'rgba(38, 56, 0, 0.68)';
    ctx.lineWidth = 7;
    ctx.filter = 'blur(2px)';
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }, [width, height, heroLighting]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className={`block shrink-0 ${className}`}
      aria-label="Official JEKash Badge"
    />
  );
};
