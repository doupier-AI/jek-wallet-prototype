import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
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
  onOpenPoolSheet: () => void;
}

export const UnifiedJEKashCard: React.FC<UnifiedJEKashCardProps> = ({
  pockets,
  spendableHkd,
  autoOffsetEnabled,
  autoOffsetThreshold,
  onOpenPoolSheet,
}) => {
  const { t } = useI18n();
  const isBelowMin = spendableHkd < MIN_OFFSET_HKD;
  const progressPct = Math.min(100, Math.max(0, Math.round((spendableHkd / MIN_OFFSET_HKD) * 100)));
  const neededMore = round2(Math.max(0, MIN_OFFSET_HKD - spendableHkd));

  const autoLabel = !autoOffsetEnabled
    ? t.autoOffsetOff
    : autoOffsetThreshold === 0
      ? t.autoOffsetAll
      : t.autoOffsetMin(autoOffsetThreshold);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.985 }}
      onClick={onOpenPoolSheet}
      className="basalt-card group mx-4 mb-3.5 flex w-[calc(100%-32px)] shrink-0 flex-col gap-2.5 rounded-[26px] p-[17px_19px] text-left transition-colors hover:border-white/[0.14] focus:outline-none"
    >
      {/* Top Row: Official Ref-1 Mini Badge + Label + Auto-Offset Status Pill */}
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex items-center gap-[9px]">
          <div style={{ filter: 'drop-shadow(0 2px 5px rgba(200, 255, 46, 0.22))' }}>
            <JEKashBadgeCanvas width={30} height={22} />
          </div>
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[#B6BDB2]">
            {t.unifiedJEKash}
          </span>
        </div>

        <div
          className={`inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 font-mono text-[9.5px] font-medium transition-colors ${
            autoOffsetEnabled
              ? 'border-[#C8FF2E]/35 bg-[#C8FF2E]/[0.11] text-[#C8FF2E]'
              : 'border-white/[0.085] bg-white/[0.04] text-[#90988C]'
          }`}
        >
          <span
            className={`h-[5px] w-[5px] rounded-full ${
              autoOffsetEnabled
                ? 'bg-[#C8FF2E] shadow-[0_0_6px_rgba(200,255,46,0.9)]'
                : 'bg-[#555D52]'
            }`}
          />
          <span>{autoLabel}</span>
        </div>
      </div>

      {/* Main Tabular Rolling Balance */}
      <div className="flex items-center justify-between">
        <RollingBalance
          value={spendableHkd}
          className="font-display text-[35px] font-bold leading-[1.02] tracking-[-0.035em] text-[#F7FAF5]"
        />
        <ChevronRight className="h-4 w-4 text-[#6B7368] transition-transform group-hover:translate-x-0.5 group-hover:text-[#B6BDB2]" />
      </div>

      {/* Multi-Currency Auto-Pool Pills + 0% FX Tag */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(['HKD', 'JPY', 'USD'] as const).map((code) => {
          const hasBal = pockets[code] > 0;
          return (
            <span
              key={code}
              className={`inline-flex h-[22px] items-center rounded-full border px-[9px] font-mono text-[9.5px] font-medium tracking-[0.02em] ${
                hasBal
                  ? 'border-white/[0.11] bg-white/[0.055] text-[#C8CFC4]'
                  : 'border-white/[0.06] bg-white/[0.025] text-[#6B7368]'
              }`}
            >
              {code}
            </span>
          );
        })}
        <span className="inline-flex h-[22px] items-center whitespace-nowrap rounded-full border border-[#C8FF2E]/32 bg-[#C8FF2E]/[0.13] px-[9px] font-mono text-[9.5px] font-semibold tracking-[0.02em] text-[#C8FF2E]">
          {t.fxZeroPill}
        </span>
      </div>

      {/* Auto-Offset active quick confirmation when spendable >= HK$1 */}
      {!isBelowMin && autoOffsetEnabled && (
        <div className="text-[10.5px] text-[#8E968A] tabular-nums">
          {t.nextSwipeAutoHint(formatHkd(spendableHkd))}
        </div>
      )}

      {/* Goal-Gradient < HK$1.00 Edge State */}
      {isBelowMin && (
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
    </motion.button>
  );
};
