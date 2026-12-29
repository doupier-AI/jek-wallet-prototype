import React, { useEffect, useId, useRef } from 'react';
import { motion, type MotionValue } from 'framer-motion';
import type { CardFinish, FundingSourceId, JekCardItem } from '../../types';
import { useI18n } from '../../i18n/I18nContext';

export interface CardParallaxSlots {
  fgX?: MotionValue<number>;
  fgY?: MotionValue<number>;
  chipX?: MotionValue<number>;
  chipY?: MotionValue<number>;
}

/**
 * Pure Visual Card Artwork Module (ZERO tilt/stack motion logic).
 * Real Curve-style lineup:
 * - Card 1: JEK Platinum JCB (Smart Funding Card)
 * - Card 2: HSBC Visa **9485 (Linked HKD Funding Source)
 * - Card 3: Mastercard **9405 (Linked USD/Multi-FX Funding Source)
 */

export const OfficialJcbLogo: React.FC<{ variant?: 'white' | 'silver' }> = ({
  variant = 'white',
}) => {
  const fill = variant === 'white' ? '#F7F8FA' : '#C6CDD7';
  const ink = variant === 'white' ? '#1A1B1D' : '#181E2B';
  return (
    <svg width="46" height="36" viewBox="0 0 64 50" fill="none" aria-label="JCB">
      <path d="M9 2H20V39C20 44 16 48 11 48H2V11C2 6 5 2 9 2Z" fill={fill} />
      <path d="M30 2H41V39C41 44 37 48 32 48H23V11C23 6 26 2 30 2Z" fill={fill} />
      <path d="M51 2H62V39C62 44 58 48 53 48H44V11C44 6 47 2 51 2Z" fill={fill} />
      <text
        x="11"
        y="31.5"
        textAnchor="middle"
        fill={ink}
        fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
        fontWeight="900"
        fontSize="19.5"
      >
        J
      </text>
      <text
        x="31.5"
        y="31.5"
        textAnchor="middle"
        fill={ink}
        fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
        fontWeight="900"
        fontSize="19.5"
      >
        C
      </text>
      <text
        x="53"
        y="31.5"
        textAnchor="middle"
        fill={ink}
        fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
        fontWeight="900"
        fontSize="19.5"
      >
        B
      </text>
    </svg>
  );
};

export const OfficialEmvChip: React.FC<{ variant?: 'gold' | 'silver' }> = ({
  variant = 'gold',
}) => {
  const uid = useId();
  const gradId = `emv-${variant}-${uid}`;
  const strokeColor = variant === 'gold' ? 'rgba(66, 51, 22, 0.72)' : 'rgba(42, 48, 56, 0.56)';
  return (
    <svg width="42" height="32" viewBox="0 0 54 42" fill="none" aria-hidden="true">
      <defs>
        {variant === 'gold' ? (
          <linearGradient id={gradId} x1="0" y1="0" x2="54" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DFC686" />
            <stop offset="35%" stopColor="#C8AA67" />
            <stop offset="70%" stopColor="#B89752" />
            <stop offset="100%" stopColor="#D3B979" />
          </linearGradient>
        ) : (
          <linearGradient id={gradId} x1="0" y1="0" x2="54" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E1E4DD" />
            <stop offset="38%" stopColor="#C8CCC3" />
            <stop offset="74%" stopColor="#B4B9AF" />
            <stop offset="100%" stopColor="#D4D8CE" />
          </linearGradient>
        )}
      </defs>
      <rect
        x="0.75"
        y="0.75"
        width="52.5"
        height="40.5"
        rx="7.5"
        fill={`url(#${gradId})`}
        stroke={variant === 'gold' ? 'rgba(255,244,210,0.45)' : 'rgba(255,255,255,0.48)'}
        strokeWidth="1"
      />
      <path
        d="M18.5 1.2V11.5C18.5 13.5 16.5 15 14 15H1.2M1.2 27H14C16.5 27 18.5 28.5 18.5 30.5V40.8M35.5 1.2V11.5C35.5 13.5 37.5 15 40 15H52.8M52.8 27H40C37.5 27 35.5 28.5 35.5 30.5V40.8"
        stroke={strokeColor}
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M18.5 11.5C21.5 11.5 22 14.5 22 21C22 27.5 21.5 30.5 18.5 30.5M35.5 11.5C32.5 11.5 32 14.5 32 21C32 27.5 32.5 30.5 35.5 30.5"
        stroke={strokeColor}
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M19.5 10.2C23.5 8.8 30.5 8.8 34.5 10.2M19.5 31.8C23.5 33.2 30.5 33.2 34.5 31.8"
        stroke={strokeColor}
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <rect x="2" y="1.5" width="50" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
    </svg>
  );
};

export const CardMetalBackdrop: React.FC<{ finish: CardFinish }> = ({ finish }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 688;
    const H = 360;
    canvas.width = W;
    canvas.height = H;

    if (finish === 'jek-platinum') {
      // Velvety matte obsidian-charcoal anodized metal
      const base = ctx.createLinearGradient(0, 0, W, H);
      base.addColorStop(0.0, '#222426');
      base.addColorStop(0.38, '#1B1C1E');
      base.addColorStop(0.76, '#17181A');
      base.addColorStop(1.0, '#1C1D20');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);

      const studio = ctx.createRadialGradient(W * 0.24, H * 0.14, 10, W * 0.34, H * 0.28, W * 0.72);
      studio.addColorStop(0.0, 'rgba(255, 255, 255, 0.065)');
      studio.addColorStop(0.55, 'rgba(255, 255, 255, 0.015)');
      studio.addColorStop(1.0, 'rgba(0, 0, 0, 0.18)');
      ctx.fillStyle = studio;
      ctx.fillRect(0, 0, W, H);

      let seed = 31415;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 4200; i++) {
        const x = rand() * W;
        const y = rand() * H;
        const a = (rand() - 0.5) * 0.032;
        ctx.fillStyle = a > 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${-a})`;
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    } else if (finish === 'hsbc-visa') {
      // Refined dark graphite-crimson satin anodized card face
      const base = ctx.createLinearGradient(0, 0, W, H);
      base.addColorStop(0.0, '#1D1719');
      base.addColorStop(0.42, '#25181C');
      base.addColorStop(0.78, '#191416');
      base.addColorStop(1.0, '#120F10');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);

      const crimsonGlow = ctx.createRadialGradient(
        W * 0.84,
        H * 0.18,
        12,
        W * 0.8,
        H * 0.22,
        W * 0.56
      );
      crimsonGlow.addColorStop(0.0, 'rgba(219, 32, 48, 0.20)');
      crimsonGlow.addColorStop(0.5, 'rgba(180, 26, 40, 0.06)');
      crimsonGlow.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = crimsonGlow;
      ctx.fillRect(0, 0, W, H);

      // Subtle architectural diagonal satin lines
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
      ctx.lineWidth = 1;
      for (let d = -H; d < W + H; d += 14) {
        ctx.beginPath();
        ctx.moveTo(d, 0);
        ctx.lineTo(d - H, H);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // Mastercard USD: Refined dark slate-amber satin metal
      const base = ctx.createLinearGradient(0, 0, W, H);
      base.addColorStop(0.0, '#181B20');
      base.addColorStop(0.45, '#201F1C');
      base.addColorStop(0.8, '#17181B');
      base.addColorStop(1.0, '#111215');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);

      const amberWash = ctx.createRadialGradient(
        W * 0.76,
        H * 0.22,
        10,
        W * 0.74,
        H * 0.26,
        W * 0.55
      );
      amberWash.addColorStop(0.0, 'rgba(235, 148, 42, 0.17)');
      amberWash.addColorStop(0.5, 'rgba(215, 76, 36, 0.05)');
      amberWash.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = amberWash;
      ctx.fillRect(0, 0, W, H);

      let seed = 8291;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 3600; i++) {
        const x = rand() * W;
        const y = rand() * H;
        const a = (rand() - 0.5) * 0.028;
        ctx.fillStyle = a > 0 ? `rgba(255,240,218,${a})` : `rgba(0,0,0,${-a})`;
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    const edge = ctx.createLinearGradient(0, 0, W, 0);
    edge.addColorStop(0.0, 'rgba(255,255,255,0.06)');
    edge.addColorStop(0.38, 'rgba(255,255,255,0.34)');
    edge.addColorStop(0.72, 'rgba(255,255,255,0.12)');
    edge.addColorStop(1.0, 'rgba(255,255,255,0.05)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, W, 2);
  }, [finish]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
    />
  );
};

export interface JEKPlatinumFaceProps {
  panDisplay?: string;
  applePayDefault?: boolean;
  primaryFundingId?: FundingSourceId;
  parallax?: CardParallaxSlots;
}

/** Card 1: Flagship JEK Platinum JCB Smart Funding Card */
export const JEKPlatinumFace: React.FC<JEKPlatinumFaceProps> = ({
  panDisplay = '3567 72•• •• 0094',
  applePayDefault = false,
  primaryFundingId = 'hsbc-visa',
  parallax,
}) => {
  const { t } = useI18n();
  const fundingShort = t.fundingShortLabels[primaryFundingId];

  return (
    <div className="relative h-full w-full">
      <CardMetalBackdrop finish="jek-platinum" />
      <div className="relative z-[4] flex h-full flex-col justify-between p-[16px_20px_14px]">
        {/* Top Row: JEK + Active Funding Pill left, Solid White 3-pillar JCB right */}
        <motion.div
          style={parallax?.fgX ? { x: parallax.fgX, y: parallax.fgY } : undefined}
          className="flex items-start justify-between gap-2"
        >
          <div className="flex flex-col gap-1.5">
            <span className="font-display text-[23px] font-semibold leading-none tracking-[-0.025em] text-[#F6F8F7]">
              JEK
            </span>
            <span className="inline-flex w-fit items-center gap-1 whitespace-nowrap rounded-full border border-white/[0.12] bg-black/35 px-2 py-[2px] font-mono text-[8.5px] font-medium text-[#C8CFC4]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8FF2E]" />
              {t.fundingBadgeOnJek(fundingShort)}
            </span>
          </div>
          <div className="-mt-0.5 shrink-0">
            <OfficialJcbLogo variant="white" />
          </div>
        </motion.div>

        {/* Right-Center Authentic Warm Satin-Gold EMV Chip */}
        <motion.div
          style={parallax?.chipX ? { x: parallax.chipX, y: parallax.chipY } : undefined}
          className="flex items-center justify-end pr-[12px]"
        >
          <OfficialEmvChip variant="gold" />
        </motion.div>

        {/* Bottom Row: Real Masked PAN + Apple Pay left, Platinum right */}
        <motion.div
          style={parallax?.fgX ? { x: parallax.fgX, y: parallax.fgY } : undefined}
          className="flex items-end justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="truncate font-mono text-[11px] font-medium tracking-[0.06em] text-white/82 tabular-nums">
              {panDisplay}
            </span>
            <span
              className={`inline-flex h-[18px] shrink-0 items-center gap-[3px] whitespace-nowrap rounded-[5px] border px-[6px] text-[9px] font-semibold tracking-[-0.02em] transition-colors ${
                applePayDefault
                  ? 'border-[#C8FF2E]/45 bg-[#C8FF2E]/15 text-[#C8FF2E]'
                  : 'border-white/20 bg-black/35 text-white/85'
              }`}
            >
              <svg width="8" height="10" viewBox="0 0 14 17" fill="currentColor">
                <path d="M11.6 9.1c0-2 1.6-3 1.7-3.1-.9-1.4-2.4-1.6-2.9-1.6-1.2-.1-2.4.7-3 .7-.6 0-1.6-.7-2.6-.7-1.3 0-2.6.8-3.3 2-1.4 2.4-.4 6 1 8 .7 1 1.5 2 2.5 2 1 0 1.4-.6 2.6-.6 1.2 0 1.5.6 2.6.6 1.1 0 1.8-1 2.4-2 .8-1.1 1.1-2.2 1.1-2.3 0-.1-2.1-.8-2.1-3zM9.5 3.1c.6-.7 1-1.7.9-2.6-.8 0-1.9.6-2.4 1.3-.5.6-1 1.6-.8 2.5.9.1 1.8-.5 2.3-1.2z" />
              </svg>
              Pay{applePayDefault ? t.applePayDefaultTag : ''}
            </span>
          </div>

          <span className="shrink-0 pr-0.5 font-display text-[13.5px] font-light tracking-[0.04em] text-[#ECEFEF]/88">
            Platinum
          </span>
        </motion.div>
      </div>
    </div>
  );
};

export interface FundingCardFaceProps {
  numberLabel?: string;
  expiry?: string;
  isPrimaryFunding?: boolean;
  parallax?: CardParallaxSlots;
}

/** Card 2: HSBC Visa **9485 (Linked HKD Funding Source) */
export const HSBCVisaFace: React.FC<FundingCardFaceProps> = ({
  numberLabel = '•••• 9485',
  expiry = '12/27',
  isPrimaryFunding = true,
  parallax,
}) => {
  const { t } = useI18n();
  return (
    <div className="relative h-full w-full">
      <CardMetalBackdrop finish="hsbc-visa" />
      <div className="relative z-[4] flex h-full flex-col justify-between p-[16px_20px_15px]">
        <motion.div
          style={parallax?.fgX ? { x: parallax.fgX, y: parallax.fgY } : undefined}
          className="flex items-start justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            {/* Refined geometric HSBC red-white hexagon emblem */}
            <svg width="24" height="14" viewBox="0 0 36 20" fill="none" aria-hidden="true">
              <polygon points="0,10 10,0 10,20" fill="#DB0011" />
              <polygon points="36,10 26,0 26,20" fill="#DB0011" />
              <polygon points="10,0 26,0 18,10" fill="#DB0011" />
              <polygon points="10,20 26,20 18,10" fill="#DB0011" />
              <polygon points="10,0 18,10 10,20" fill="#F4F6F5" />
              <polygon points="26,0 18,10 26,20" fill="#F4F6F5" />
            </svg>
            <span className="font-display text-[18px] font-bold tracking-[-0.02em] text-[#F5F7F6]">
              HSBC
            </span>
          </div>

          <span className="font-display text-[20px] font-extrabold italic leading-none tracking-[-0.04em] text-[#EEF1F4]/92">
            VISA
          </span>
        </motion.div>

        <motion.div
          style={parallax?.chipX ? { x: parallax.chipX, y: parallax.chipY } : undefined}
          className="flex items-center justify-between"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-black/30 px-2.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.1em] text-white/75">
            {t.linkedFundingTag}
          </span>
          {isPrimaryFunding && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C8FF2E]/40 bg-[#C8FF2E]/15 px-2 py-0.5 font-mono text-[8.5px] font-semibold text-[#C8FF2E]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8FF2E]" />
              {t.activeFundingPill}
            </span>
          )}
        </motion.div>

        <motion.div
          style={parallax?.fgX ? { x: parallax.fgX, y: parallax.fgY } : undefined}
          className="flex items-end justify-between"
        >
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[13px] font-medium tracking-[0.1em] text-white/88 tabular-nums">
              {numberLabel}
            </span>
            <span className="rounded-[5px] border border-white/15 bg-white/[0.06] px-1.5 py-[1px] font-mono text-[9px] font-semibold text-white/85">
              HKD
            </span>
          </div>
          <span className="font-mono text-[10px] text-white/55 tabular-nums">
            Exp {expiry}
          </span>
        </motion.div>
      </div>
    </div>
  );
};

/** Card 3: Mastercard **9405 (Linked USD / Multi-FX Funding Source) */
export const MastercardUsdFace: React.FC<FundingCardFaceProps> = ({
  numberLabel = '•••• 9405',
  expiry = '12/27',
  isPrimaryFunding = false,
  parallax,
}) => {
  const { t } = useI18n();
  return (
    <div className="relative h-full w-full">
      <CardMetalBackdrop finish="mc-usd" />
      <div className="relative z-[4] flex h-full flex-col justify-between p-[16px_20px_15px]">
        <motion.div
          style={parallax?.fgX ? { x: parallax.fgX, y: parallax.fgY } : undefined}
          className="flex items-start justify-between gap-2"
        >
          <span className="font-display text-[18px] font-bold tracking-[-0.02em] text-[#F2F4F7]">
            Mastercard
          </span>

          {/* Clean interlocking Mastercard dual circles */}
          <svg width="36" height="22" viewBox="0 0 36 22" fill="none" aria-label="Mastercard">
            <circle cx="13" cy="11" r="9.5" fill="#EB001B" fillOpacity="0.92" />
            <circle cx="23" cy="11" r="9.5" fill="#F79E1B" fillOpacity="0.88" />
            <path
              d="M18 3.65C16.05 5.38 14.8 7.91 14.8 11C14.8 14.09 16.05 16.62 18 18.35C19.95 16.62 21.2 14.09 21.2 11C21.2 7.91 19.95 5.38 18 3.65Z"
              fill="#FF5F00"
            />
          </svg>
        </motion.div>

        <motion.div
          style={parallax?.chipX ? { x: parallax.chipX, y: parallax.chipY } : undefined}
          className="flex items-center justify-between"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-black/30 px-2.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.1em] text-white/75">
            {t.linkedFundingTag}
          </span>
          {isPrimaryFunding && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C8FF2E]/40 bg-[#C8FF2E]/15 px-2 py-0.5 font-mono text-[8.5px] font-semibold text-[#C8FF2E]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8FF2E]" />
              {t.activeFundingPill}
            </span>
          )}
        </motion.div>

        <motion.div
          style={parallax?.fgX ? { x: parallax.fgX, y: parallax.fgY } : undefined}
          className="flex items-end justify-between"
        >
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[13px] font-medium tracking-[0.1em] text-white/88 tabular-nums">
              {numberLabel}
            </span>
            <span className="rounded-[5px] border border-white/15 bg-white/[0.06] px-1.5 py-[1px] font-mono text-[9px] font-semibold text-white/85">
              USD
            </span>
          </div>
          <span className="font-mono text-[10px] text-white/55 tabular-nums">
            Exp {expiry}
          </span>
        </motion.div>
      </div>
    </div>
  );
};

/** Dispatcher rendering the right pure visual face for any JekCardItem */
export const CardFaceView: React.FC<{
  card: JekCardItem;
  applePayDefault?: boolean;
  primaryFundingId?: FundingSourceId;
  revealCredentials?: boolean;
  parallax?: CardParallaxSlots;
}> = ({
  card,
  applePayDefault = false,
  primaryFundingId = 'hsbc-visa',
  revealCredentials = false,
  parallax,
}) => {
  if (card.finish === 'jek-platinum') {
    return (
      <JEKPlatinumFace
        panDisplay={revealCredentials && card.fullPan ? card.fullPan : card.maskedPan}
        applePayDefault={applePayDefault}
        primaryFundingId={primaryFundingId}
        parallax={parallax}
      />
    );
  }
  if (card.finish === 'hsbc-visa') {
    return (
      <HSBCVisaFace
        numberLabel={card.numberLabel}
        expiry={card.expiry}
        isPrimaryFunding={primaryFundingId === 'hsbc-visa'}
        parallax={parallax}
      />
    );
  }
  return (
    <MastercardUsdFace
      numberLabel={card.numberLabel}
      expiry={card.expiry}
      isPrimaryFunding={primaryFundingId === 'mc-usd'}
      parallax={parallax}
    />
  );
};
