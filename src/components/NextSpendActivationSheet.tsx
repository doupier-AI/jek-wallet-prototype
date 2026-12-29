import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X, Zap } from 'lucide-react';
import type { AutoOffsetThreshold, CurrencyPockets, FundingSourceId } from '../types';
import { TOKENS } from '../theme/tokens';
import { useI18n } from '../i18n/I18nContext';
import { JEKashBadgeCanvas } from './JEKashBadgeCanvas';
import { formatHkd, jpyToHkd, usdToHkd } from '../utils/currency';

interface NextSpendActivationSheetProps {
  open: boolean;
  pockets: CurrencyPockets;
  spendableHkd: number;
  primaryFundingId: FundingSourceId;
  autoOffsetThreshold: AutoOffsetThreshold;
  onChangeThreshold: (threshold: AutoOffsetThreshold) => void;
  onEnableAutoApply: () => void;
  onArmNextSpendOnly: () => void;
  onClose: () => void;
}

/**
 * At-Checkout Smart Split-Funding Activation Sheet (replaces old post-spend Offset slider).
 * Zero refunds, zero cash-out, zero funding-source switching: arms Unified JEKash for checkout.
 */
export const NextSpendActivationSheet: React.FC<NextSpendActivationSheetProps> = ({
  open,
  pockets,
  spendableHkd,
  primaryFundingId,
  autoOffsetThreshold,
  onChangeThreshold,
  onEnableAutoApply,
  onArmNextSpendOnly,
  onClose,
}) => {
  const { t } = useI18n();

  const thresholds: { value: AutoOffsetThreshold; label: string }[] = [
    { value: 0, label: t.thresholdAll },
    { value: 10, label: t.thresholdTen },
    { value: 50, label: t.thresholdFifty },
  ];

  const poolParts: string[] = [];
  if (pockets.HKD > 0) poolParts.push(`${formatHkd(pockets.HKD)} HKD`);
  if (pockets.JPY > 0) poolParts.push(`¥${pockets.JPY.toLocaleString('en-US')} JPY`);
  if (pockets.USD > 0) poolParts.push(`US$${pockets.USD.toFixed(2)} USD`);

  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-40 flex flex-col justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-[5px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={TOKENS.springs.sheet}
            className="relative z-10 flex max-h-[88%] flex-col overflow-y-auto screen-scroll rounded-t-[30px] border-t border-white/[0.12] bg-gradient-to-b from-[#1B1E19] to-[#10120F] px-5 pt-3 pb-7 shadow-[0_-24px_60px_rgba(0,0,0,0.88)]"
          >
            <div className="mx-auto mb-3.5 h-1 w-9 shrink-0 rounded-full bg-white/20" />

            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <JEKashBadgeCanvas width={36} height={26} />
                <div>
                  <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#C8FF2E]">
                    {t.activationEyebrow}
                  </span>
                  <h2 className="mt-0.5 font-display text-[17.5px] font-bold leading-snug tracking-[-0.02em] text-[#F5F8F3] tabular-nums">
                    {t.activationTitle(formatHkd(spendableHkd))}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close activation sheet"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.09] bg-white/[0.04] text-[#A5AEA1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Transparent Multi-Currency Auto-Pool Preview */}
            <div className="mt-4 rounded-[22px] border border-white/[0.08] bg-[#0C0E0B] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#8B9387]">
                  {t.activationPoolSummaryLabel}
                </span>
                <span className="whitespace-nowrap rounded-full border border-[#C8FF2E]/30 bg-[#C8FF2E]/[0.12] px-2 py-0.5 font-mono text-[9px] font-semibold text-[#C8FF2E]">
                  {t.activationPoolFeeTag}
                </span>
              </div>

              <div className="mt-2 font-mono text-[11.5px] leading-[1.55] text-[#EFF3EC] tabular-nums">
                {poolParts.join(' + ')} ={' '}
                <strong className="text-[#C8FF2E]">{formatHkd(spendableHkd)}</strong>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-1.5 font-mono text-[9.5px] tabular-nums">
                <div className="rounded-[10px] border border-white/[0.06] bg-white/[0.03] px-2 py-1.5">
                  <div className="text-[#7A8277]">HKD</div>
                  <div className="font-semibold text-[#F2F5F0]">{formatHkd(pockets.HKD)}</div>
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-white/[0.03] px-2 py-1.5">
                  <div className="text-[#7A8277]">JPY</div>
                  <div className="font-semibold text-[#F2F5F0]">
                    ¥{pockets.JPY} ({formatHkd(jpyToHkd(pockets.JPY))})
                  </div>
                </div>
                <div className="rounded-[10px] border border-white/[0.06] bg-white/[0.03] px-2 py-1.5">
                  <div className="text-[#7A8277]">USD</div>
                  <div className="font-semibold text-[#F2F5F0]">
                    ${pockets.USD.toFixed(2)} ({formatHkd(usdToHkd(pockets.USD))})
                  </div>
                </div>
              </div>

              <p className="mt-3 text-[11.5px] leading-[1.5] text-[#A5AEA1]">
                {t.activationExplanation(t.fundingShortLabels[primaryFundingId])}
              </p>
            </div>

            {/* Clean Inline Threshold Selector for Auto-Apply */}
            <div className="mt-3.5 rounded-[18px] border border-white/[0.07] bg-[#141713] p-3">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#848C80]">
                {t.thresholdLabel}
              </span>
              <div className="mt-2 flex gap-1.5">
                {thresholds.map((item) => {
                  const active = autoOffsetThreshold === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => onChangeThreshold(item.value)}
                      className={`flex-1 whitespace-nowrap rounded-full py-1.5 font-mono text-[10.5px] font-semibold transition-colors ${
                        active
                          ? 'bg-[#C8FF2E] text-[#090C06]'
                          : 'border border-white/[0.09] bg-white/[0.04] text-[#B6BDB2]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA: Turn On Auto-Apply JEKash First */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={onEnableAutoApply}
              className="mt-4 flex h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] font-display text-[14px] font-extrabold tracking-[-0.015em] text-[#090C06] shadow-[0_8px_24px_rgba(200,255,46,0.28)] hover:bg-[#D2FF54]"
            >
              <Zap className="h-4 w-4 fill-[#090C06]" />
              <span>{t.activationPrimaryCta}</span>
            </motion.button>

            {/* Secondary CTA: 1-Time Apply to Next Spend Only */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={onArmNextSpendOnly}
              className="mt-2.5 flex h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.05] font-display text-[13px] font-bold text-[#F5F8F3] hover:border-[#C8FF2E]/35 hover:bg-white/[0.08]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C8FF2E]" />
              <span>{t.activationSecondaryCta}</span>
            </motion.button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
