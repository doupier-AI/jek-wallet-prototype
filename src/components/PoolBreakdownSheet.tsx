import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, X } from 'lucide-react';
import type { CurrencyPockets } from '../types';
import { TOKENS } from '../theme/tokens';
import { useI18n } from '../i18n/I18nContext';
import { JEKashBadgeCanvas } from './JEKashBadgeCanvas';
import { RollingBalance } from './RollingBalance';
import { formatHkd, jpyToHkd, usdToHkd } from '../utils/currency';

interface PoolBreakdownSheetProps {
  open: boolean;
  pockets: CurrencyPockets;
  spendableHkd: number;
  onClose: () => void;
}

/**
 * Pure read-only transparent multi-currency breakdown sheet.
 * Zero configuration switches: foreign JEKash balances auto-pool into HKD at 0% FX.
 */
export const PoolBreakdownSheet: React.FC<PoolBreakdownSheetProps> = ({
  open,
  pockets,
  spendableHkd,
  onClose,
}) => {
  const { t } = useI18n();
  const jpyHkd = jpyToHkd(pockets.JPY);
  const usdHkd = usdToHkd(pockets.USD);

  const rows = [
    {
      code: 'HKD' as const,
      label: t.currencyNames.HKD,
      orig: formatHkd(pockets.HKD),
      hkdEq: formatHkd(pockets.HKD),
      rateNote: t.currencyNotes.HKD,
    },
    {
      code: 'JPY' as const,
      label: t.currencyNames.JPY,
      orig: `¥${pockets.JPY.toLocaleString('en-US')}`,
      hkdEq: formatHkd(jpyHkd),
      rateNote: t.currencyNotes.JPY,
    },
    {
      code: 'USD' as const,
      label: t.currencyNames.USD,
      orig: `US$${pockets.USD.toFixed(2)}`,
      hkdEq: formatHkd(usdHkd),
      rateNote: t.currencyNotes.USD,
    },
  ];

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
            className="absolute inset-0 bg-black/70 backdrop-blur-[4px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={TOKENS.springs.sheet}
            className="relative z-10 flex max-h-[86%] flex-col rounded-t-[30px] border-t border-white/[0.12] bg-gradient-to-b from-[#1A1D18] to-[#10120F] px-5 pt-3 pb-7 shadow-[0_-20px_50px_rgba(0,0,0,0.85)]"
          >
            <div className="mx-auto mb-3.5 h-1 w-9 rounded-full bg-white/20" />

            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <JEKashBadgeCanvas width={34} height={25} />
                <div>
                  <h2 className="font-display text-[17px] font-bold tracking-[-0.02em] text-[#F5F8F3]">
                    {t.poolSheetTitle}
                  </h2>
                  <p className="text-[11.5px] text-[#8B9387]">{t.poolSheetSub}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close pool breakdown"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.09] bg-white/[0.04] text-[#A5AEA1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Spendable Pool Hero Box */}
            <div className="mt-4 rounded-[22px] border border-white/[0.08] bg-[#0C0E0B] p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#848C80]">
                  {t.spendablePoolNow}
                </span>
                <span className="whitespace-nowrap rounded-full border border-[#C8FF2E]/30 bg-[#C8FF2E]/[0.12] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[#C8FF2E]">
                  {t.zeroFxBadge}
                </span>
              </div>
              <div className="mt-1.5">
                <RollingBalance
                  value={spendableHkd}
                  className="font-display text-[34px] font-bold leading-none tracking-[-0.035em] text-[#F7FAF5]"
                />
              </div>
              <p className="mt-2.5 text-[11px] leading-[1.45] text-[#9EA79A]">
                {t.autoPoolRuleNote}
              </p>
            </div>

            {/* Transparent Multi-Currency Rows (Read-Only) */}
            <div className="mt-3.5 flex flex-col gap-2">
              {rows.map((row) => (
                <div
                  key={row.code}
                  className="flex items-center justify-between rounded-[18px] border border-white/[0.08] bg-white/[0.035] px-3.5 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-[12px] border border-[#C8FF2E]/20 bg-[#1F241B] font-mono text-[11px] font-bold text-[#C8FF2E]">
                      {row.code}
                    </div>
                    <div>
                      <div className="text-[13px] font-semibold text-[#F2F5F0]">{row.label}</div>
                      <span className="font-mono text-[10px] text-[#7A8277]">{row.rateNote}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end tabular-nums">
                    <span className="text-[13.5px] font-semibold text-[#F5F8F3]">{row.orig}</span>
                    <span className="font-mono text-[10px] text-[#8E968A]">≈ {row.hkdEq}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Clause 5.3 Transparent Disclosure */}
            <div className="mt-3.5 flex items-start gap-2 px-1 text-[10.5px] leading-[1.45] text-[#7A8277]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8B9387]" />
              <span>{t.clause53Footnote}</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
