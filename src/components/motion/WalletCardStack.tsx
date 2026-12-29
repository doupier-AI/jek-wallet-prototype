import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight } from 'lucide-react';
import type { FundingSourceId, JekCardItem } from '../../types';
import { useI18n } from '../../i18n/I18nContext';
import { CardFaceView } from './CardFaces';
import { MetallicCardSurface, type MetallicGlareConfig } from './MetallicCardSurface';

export interface CardStackConfig {
  /** Vertical peek offset in px for each card tucked behind the front card */
  peekOffsetY: number;
  /** Scale decrement per rear card layer */
  peekScaleStep: number;
  /** Spring stiffness when cards cycle positions */
  switchStiffness: number;
  /** Spring damping when cards cycle positions */
  switchDamping: number;
  /** Subtle upward lift / tuck energy impulse on card switch */
  exitLiftY: number;
  /** Drag threshold in px to trigger horizontal swipe card switch */
  swipeThresholdPx: number;
}

export const DEFAULT_CARD_STACK_CONFIG: CardStackConfig = {
  peekOffsetY: 12,
  peekScaleStep: 0.065,
  switchStiffness: 220,
  switchDamping: 23,
  exitLiftY: -12,
  swipeThresholdPx: 48,
};

export interface WalletCardStackProps {
  cards: JekCardItem[];
  activeIndex: number;
  applePayDefault?: boolean;
  primaryFundingId?: FundingSourceId;
  revealCredentials?: boolean;
  onSelectIndex: (index: number) => void;
  onCycleNext: () => void;
  /** Independent tuning overrides for stack/switch physics */
  stackConfig?: Partial<CardStackConfig>;
  /** Independent tuning overrides forwarded to the active front MetallicCardSurface */
  glareConfig?: Partial<MetallicGlareConfig>;
  className?: string;
}

/**
 * MODULE 2: Standalone Stacked Card Switch Component (`wallet-stack-card-peek`)
 * Purely manages peeking rear card layers, spring switching (button / tap-peek / drag-swipe),
 * expanding indicator pills, and firing `glarePulseKey` onto <MetallicCardSurface> on landing.
 */
export const WalletCardStack: React.FC<WalletCardStackProps> = ({
  cards,
  activeIndex,
  applePayDefault = false,
  primaryFundingId = 'hsbc-visa',
  revealCredentials = false,
  onSelectIndex,
  onCycleNext,
  stackConfig,
  glareConfig,
  className = '',
}) => {
  const { t } = useI18n();
  const cfg: CardStackConfig = useMemo(
    () => ({ ...DEFAULT_CARD_STACK_CONFIG, ...stackConfig }),
    [stackConfig]
  );

  // Increment glare pulse key every time a new card lands in front
  const [glarePulseKey, setGlarePulseKey] = useState(0);
  const [recentOutId, setRecentOutId] = useState<string | null>(null);
  const prevIndexRef = useRef(activeIndex);

  useEffect(() => {
    if (prevIndexRef.current !== activeIndex) {
      setRecentOutId(cards[prevIndexRef.current]?.id ?? null);
      prevIndexRef.current = activeIndex;
      setGlarePulseKey((k) => k + 1);
      const t = window.setTimeout(() => setRecentOutId(null), 260);
      return () => window.clearTimeout(t);
    }
  }, [activeIndex, cards]);

  const activeCard = cards[activeIndex];
  const topPadding = Math.max(18, Math.round(cfg.peekOffsetY * 1.92));

  const ordered = cards.map((card, idx) => {
    const stackPos = (idx - activeIndex + cards.length) % cards.length;
    return { card, idx, stackPos };
  });

  const springTransition = {
    type: 'spring' as const,
    stiffness: cfg.switchStiffness,
    damping: cfg.switchDamping,
    mass: 0.92,
  };

  return (
    <div className={`select-none ${className}`}>
      {/* Stacked Peeking Card Stage */}
      <div className="relative" style={{ paddingTop: topPadding }}>
        <div className="relative h-[184px] w-full">
          {ordered.map(({ card, idx, stackPos }) => {
            const isFront = stackPos === 0;
            const yOffset =
              stackPos === 0
                ? 0
                : stackPos === 1
                  ? -cfg.peekOffsetY
                  : -Math.round(cfg.peekOffsetY * 1.85);
            const scaleVal = Math.max(0.76, 1 - stackPos * cfg.peekScaleStep);
            const zIdx = stackPos === 0 ? 30 : stackPos === 1 ? 20 : 10;
            const peekBrightness = stackPos === 0 ? 1 : stackPos === 1 ? 0.84 : 0.62;
            const isTucking = recentOutId === card.id && !isFront;

            return (
              <motion.div
                key={card.id}
                layout={false}
                initial={false}
                animate={{
                  y: isTucking ? yOffset + cfg.exitLiftY * 0.45 : yOffset,
                  scale: scaleVal,
                  rotateZ: isFront ? 0 : stackPos === 1 ? 0.35 : -0.45,
                  opacity: stackPos === 2 ? 0.86 : 1,
                }}
                transition={springTransition}
                drag={isFront ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={(_, info) => {
                  if (!isFront) return;
                  if (
                    Math.abs(info.offset.x) > cfg.swipeThresholdPx ||
                    Math.abs(info.velocity.x) > 360
                  ) {
                    onCycleNext();
                  }
                }}
                onClick={() => {
                  if (!isFront) onSelectIndex(idx);
                }}
                whileHover={!isFront ? { y: yOffset - 3 } : undefined}
                style={{
                  zIndex: zIdx,
                  filter: `brightness(${peekBrightness})`,
                }}
                className={`absolute inset-0 ${
                  isFront ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                }`}
              >
                {isFront ? (
                  <MetallicCardSurface
                    interactive
                    glarePulseKey={glarePulseKey}
                    config={glareConfig}
                  >
                    {(parallax) => (
                      <CardFaceView
                        card={card}
                        applePayDefault={applePayDefault}
                        primaryFundingId={primaryFundingId}
                        revealCredentials={revealCredentials}
                        parallax={parallax}
                      />
                    )}
                  </MetallicCardSurface>
                ) : (
                  <div
                    className="relative h-full w-full overflow-hidden rounded-[22px] border border-white/[0.14]"
                    style={{
                      boxShadow:
                        '0 -2px 12px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
                    }}
                  >
                    <CardFaceView
                      card={card}
                      applePayDefault={applePayDefault}
                      primaryFundingId={primaryFundingId}
                    />
                    {/* Subtle peeking top-edge metallic catchlight */}
                    <div
                      className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[1.5px]"
                      style={{
                        background:
                          stackPos === 1
                            ? 'linear-gradient(90deg, rgba(255,255,255,0.08) 0%, rgba(200,255,46,0.28) 50%, rgba(255,255,255,0.08) 100%)'
                            : 'linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0.04) 100%)',
                      }}
                    />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Clean Deck Control Bar: Indicator pill (1/3) + Switch Card button */}
      <div className="mt-2.5 flex items-center justify-between px-1">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            {cards.map((c, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-label={`Select ${c.name} ${c.tier}`}
                  className="py-1 focus:outline-none"
                >
                  <motion.span
                    layout
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className={`block h-[5px] rounded-full ${
                      active ? 'w-4 bg-[#C8FF2E]' : 'w-[5px] bg-white/25 hover:bg-white/40'
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[10px] font-medium text-[#8B9387] tabular-nums shrink-0">
            {activeIndex + 1} / {cards.length}
          </span>
          <span className="truncate text-[10.5px] text-[#6E766B]">
            · {t.cardSubtitles[activeCard.finish]}
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={onCycleNext}
          className="inline-flex h-[26px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.11] bg-[#181B16] px-2.5 text-[10.5px] font-medium text-[#DCE2D8] transition-colors hover:border-[#C8FF2E]/40 hover:text-[#F5F8F3]"
        >
          <ArrowLeftRight className="h-3 w-3 text-[#C8FF2E]" />
          <span>{t.switchCard}</span>
        </motion.button>
      </div>
    </div>
  );
};
