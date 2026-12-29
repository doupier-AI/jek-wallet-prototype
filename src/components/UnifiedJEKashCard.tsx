import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Sparkles, Zap } from 'lucide-react';
import type { AutoOffsetThreshold, CurrencyPockets } from '../types';
import { useI18n } from '../i18n/I18nContext';
import { JEKashBadgeCanvas } from './JEKashBadgeCanvas';
import { RollingBalance } from './RollingBalance';
import { MIN_OFFSET_HKD, formatHkd, round2 } from '../utils/currency';

interface UnifiedJEKashCardProps {
  pockets: CurrencyPockets;
  spendableHkd: number;
  autoOffsetEnabled: boolean;
  autoOffsetThreshold: AutoOffsetThreshold;
  applyNextSpendArmed: boolean;
  showActivatePrompt: boolean;
  onOpenPoolSheet: () => void;
  onOpenActivationSheet: () => void;
  onToggleAutoApply: (enabled: boolean) => void;
  onToggleNextSpendArmed: () => void;
}

/**
 * Unified JEKash Hero Card with zero-friction At-Checkout Redemption Controls:
 * - Primary 1-tap toggle: `Auto-Apply First`
 * - Compact secondary 1-tap pill (when Auto-Apply is Off): `Apply to Next Spend`
 * - Dynamic status readout + Goal-Gradient `< HK$1.00` bar
 */
export const UnifiedJEKashCard: React.FC<UnifiedJEKashCardProps> = ({
  pockets,
  spendableHkd,
  autoOffsetEnabled,
  autoOffsetThreshold,
  applyNextSpendArmed,
  showActivatePrompt,
  onOpenPoolSheet,
  onOpenActivationSheet,
  onToggleAutoApply,
  onToggleNextSpendArmed,
}) => {
  const { t } = useI18n();
  const isBelowMin = spendableHkd < MIN_OFFSET_HKD;
  const progressPct = Math.min(100, Math.max(0, Math.round((spendableHkd / MIN_OFFSET_HKD) * 100)));
  const neededMore = round2(Math.max(0, MIN_OFFSET_HKD - spendableHkd));

  const autoLabel = autoOffsetEnabled
    ? autoOffsetThreshold === 0
      ? t.autoOffsetAll
      : t.autoOffsetMin(autoOffsetThreshold)
    : t.pooledSummaryPill;

  return (
    <div className="basalt-card mx-4 mb-3.5 flex shrink-0 flex-col gap-2.5 rounded-[26px] p-[16px_18px]">
      {/* Clickable Balance Header Area -> Opens Read-Only Multi-Currency Pool Breakdown */}
      <button
        type="button"
        onClick={onOpenPoolSheet}
        className="group flex w-full flex-col gap-2 text-left focus:outline-none"
      >
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex items-center gap-[9px]">
            <div style={{ filter: 'drop-shadow(0 2px 5px rgba(200, 255, 46, 0.22))' }}>
              <JEKashBadgeCanvas width={30} height={22} />
            </div>
            <span className="whitespace-nowrap text-[13px] font-medium tracking-[-0.01em] text-[#B6BDB2]">
              {t.unifiedJEKash}
            </span>
          </div>

          <span className="inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 font-mono text-[9px] font-medium text-[#98A194]">
            {autoLabel}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <RollingBalance
            value={spendableHkd}
            className="font-display text-[34px] font-bold leading-[1.02] tracking-[-0.035em] text-[#F7FAF5]"
          />
          <ChevronRight className="h-4 w-4 text-[#6B7368] transition-transform group-hover:translate-x-0.5 group-hover:text-[#C8FF2E]" />
        </div>

        {/* Multi-Currency Auto-Pool Pills + 0% FX Tag */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['HKD', 'JPY', 'USD'] as const).map((code) => {
            const hasBal = pockets[code] > 0;
            return (
              <span
                key={code}
                className={`inline-flex h-[21px] items-center rounded-full border px-[8.5px] font-mono text-[9px] font-medium tracking-[0.02em] ${
                  hasBal
                    ? 'border-white/[0.11] bg-white/[0.055] text-[#C8CFC4]'
                    : 'border-white/[0.06] bg-white/[0.025] text-[#6B7368]'
                }`}
              >
                {code}
              </span>
            );
          })}
          <span className="inline-flex h-[21px] items-center whitespace-nowrap rounded-full border border-[#C8FF2E]/32 bg-[#C8FF2E]/[0.13] px-[8.5px] font-mono text-[9px] font-semibold tracking-[0.02em] text-[#C8FF2E]">
            {t.fxZeroPill}
          </span>
        </div>
      </button>

      {/* At-Checkout Redemption Controls (or Goal-Gradient < HK$1.00 Edge State) */}
      {!isBelowMin ? (
        <div className="mt-0.5 flex flex-col gap-2 border-t border-white/[0.07] pt-2.5">
          <div className="flex items-center justify-between gap-2">
            {/* Primary 1-Tap Toggle: Auto-Apply First */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={autoOffsetEnabled}
                aria-label={t.autoApplyToggleLabel}
                onClick={() => onToggleAutoApply(!autoOffsetEnabled)}
                className={`relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors ${
                  autoOffsetEnabled ? 'bg-[#C8FF2E]' : 'bg-white/[0.15]'
                }`}
              >
                <motion.span
                  layout
                  transition={{ type: 'spring', stiffness: 460, damping: 30 }}
                  className={`absolute top-[2px] h-[18px] w-[18px] rounded-full ${
                    autoOffsetEnabled ? 'left-[18px] bg-[#090C06]' : 'left-[2px] bg-[#DCE2D8]'
                  }`}
                />
              </button>
              <span className="text-[11.5px] font-semibold text-[#EFF3EC]">
                {t.autoApplyToggleLabel}
              </span>
            </div>

            {/* Compact Secondary 1-Tap Pill when Auto-Apply is Off: Apply to Next Spend */}
            {!autoOffsetEnabled && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={onToggleNextSpendArmed}
                className={`inline-flex h-[26px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 font-mono text-[9.5px] font-semibold transition-colors ${
                  applyNextSpendArmed
                    ? 'border-[#C8FF2E]/50 bg-[#C8FF2E] text-[#090C06] shadow-[0_3px_12px_rgba(200,255,46,0.28)]'
                    : 'border-white/[0.12] bg-white/[0.05] text-[#DCE2D8] hover:border-[#C8FF2E]/40'
                }`}
              >
                <Sparkles
                  className={`h-2.5 w-2.5 ${
                    applyNextSpendArmed ? 'text-[#090C06]' : 'text-[#C8FF2E]'
                  }`}
                />
                <span>
                  {applyNextSpendArmed ? t.applyNextSpendArmedBtn : t.applyNextSpendBtn}
                </span>
              </motion.button>
            )}
          </div>

          {/* Dynamic At-Checkout Status Line */}
          {autoOffsetEnabled ? (
            <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-[#C8FF2E] tabular-nums">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C8FF2E] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C8FF2E]" />
              </span>
              <span>{t.statusAutoActive(formatHkd(spendableHkd))}</span>
            </div>
          ) : applyNextSpendArmed ? (
            <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-[#C8FF2E] tabular-nums">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C8FF2E] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C8FF2E]" />
              </span>
              <span>{t.statusNextArmed(formatHkd(spendableHkd))}</span>
            </div>
          ) : showActivatePrompt ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={onOpenActivationSheet}
              className="mt-0.5 flex h-[34px] w-full items-center justify-center gap-1.5 rounded-full bg-[#C8FF2E] font-display text-[11.5px] font-extrabold text-[#090C06] shadow-[0_4px_16px_rgba(200,255,46,0.24)] hover:bg-[#D2FF54]"
            >
              <Zap className="h-3.5 w-3.5 fill-[#090C06]" />
              <span>{t.activateNextSpendCta(formatHkd(spendableHkd))}</span>
            </motion.button>
          ) : (
            <div className="text-[10.5px] text-[#848C80]">{t.statusBothOff}</div>
          )}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-0.5 flex flex-col gap-1.5 rounded-[14px] border border-[#C8FF2E]/20 bg-[#C8FF2E]/[0.05] px-3 py-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#DCE2D8] tabular-nums">
              {t.belowMinUnlock(formatHkd(neededMore))}
            </span>
            <span className="font-mono text-[10px] font-semibold text-[#C8FF2E] tabular-nums">
              {progressPct}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.09]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              className="h-full rounded-full bg-[#C8FF2E]"
              style={{ boxShadow: '0 0 10px rgba(200, 255, 46, 0.55)' }}
            />
          </div>
        </motion.div>
      )}
    </div>
  );
};
