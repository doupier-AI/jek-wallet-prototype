import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import type { CheckoutReceipt } from '../types';
import { TOKENS } from '../theme/tokens';
import { useI18n } from '../i18n/I18nContext';
import { formatEarnLabel, formatHkd } from '../utils/currency';

interface CheckoutSavingsSheetProps {
  receipt: CheckoutReceipt | null;
  applePayDefault: boolean;
  onSetApplePayDefault: () => void;
  onClose: () => void;
}

/**
 * Peak-End At-Checkout Split-Funding Savings Receipt Sheet.
 * Fires right after the <1s Drop Hook whenever At-Checkout Smart Split-Funding saves money live.
 */
export const CheckoutSavingsSheet: React.FC<CheckoutSavingsSheetProps> = ({
  receipt,
  applePayDefault,
  onSetApplePayDefault,
  onClose,
}) => {
  const { t } = useI18n();

  return (
    <AnimatePresence>
      {receipt && (
        <div className="absolute inset-0 z-40 flex flex-col justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/78 backdrop-blur-[5px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={TOKENS.springs.sheet}
            className="relative z-10 flex max-h-[90%] flex-col overflow-y-auto screen-scroll rounded-t-[30px] border-t border-white/[0.12] bg-gradient-to-b from-[#1B1E19] to-[#10120F] px-5 pt-3 pb-7 shadow-[0_-24px_60px_rgba(0,0,0,0.88)]"
          >
            <div className="mx-auto mb-3.5 h-1 w-9 shrink-0 rounded-full bg-white/20" />

            {/* Peak-End Celebration Header */}
            <div className="flex flex-col items-center text-center">
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={TOKENS.springs.detent}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C8FF2E] text-[#090C06] shadow-[0_6px_22px_rgba(200,255,46,0.38)]"
              >
                <Check className="h-6 w-6 stroke-[3]" />
              </motion.div>

              <span className="mt-3 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#C8FF2E]">
                {t.savingsEyebrow}
              </span>
              <h2 className="mt-1 font-display text-[22px] font-extrabold leading-tight tracking-[-0.03em] text-[#C8FF2E] tabular-nums">
                {t.savingsHeadline(formatHkd(receipt.jekashAppliedHkd))}
              </h2>
              <p className="mt-0.5 text-[11.5px] text-[#9EA79A]">
                {t.savingsSub(t.fundingFullLabels[receipt.fundingSourceId])}
              </p>
            </div>

            {/* Split-Funding Receipt Breakdown Card */}
            <div className="mt-4 rounded-[22px] border border-white/[0.08] bg-[#0C0E0B] p-4 tabular-nums">
              {/* Gross Spend */}
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5 text-[12.5px]">
                <span className="min-w-0 truncate font-semibold text-[#F5F8F3]">
                  {t.merchants[receipt.merchantKey].name} ·{' '}
                  {t.merchants[receipt.merchantKey].location}
                </span>
                <span className="shrink-0 whitespace-nowrap font-semibold text-[#F5F8F3]">
                  {formatHkd(receipt.grossHkd)}
                </span>
              </div>

              {/* JEKash Applied */}
              <div className="mt-2.5 flex flex-col gap-1 border-b border-white/[0.06] pb-2.5">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="min-w-0 text-[#C8CFC4]">
                    {t.receiptJekashApplied(receipt.currenciesUsedCount)}
                  </span>
                  <span className="shrink-0 whitespace-nowrap font-mono font-bold text-[#C8FF2E]">
                    -{formatHkd(receipt.jekashAppliedHkd)}
                  </span>
                </div>
                <span className="font-mono text-[9.5px] text-[#7D857A]">
                  {receipt.breakdownSummary}
                </span>
              </div>

              {/* Bank Card Charged Difference */}
              <div className="mt-2.5 flex items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5 text-[12.5px]">
                <span className="min-w-0 text-[#B6BDB2]">
                  {t.receiptChargedToBank(t.fundingFullLabels[receipt.fundingSourceId])}
                </span>
                <span className="shrink-0 whitespace-nowrap font-display text-[15px] font-bold text-[#F5F8F3]">
                  {formatHkd(receipt.bankChargedHkd)}
                </span>
              </div>

              {/* New JEKash Earned */}
              <div className="mt-2.5 flex items-center justify-between gap-2 text-[11.5px]">
                <span className="min-w-0 text-[#8B9387]">{t.receiptNewEarned(receipt.ratePct)}</span>
                <span className="shrink-0 whitespace-nowrap font-mono font-semibold text-[#C8FF2E]">
                  {formatEarnLabel(receipt.earnCurrency, receipt.earnOrig)}
                </span>
              </div>
            </div>

            {/* Compliance Micro-Tag */}
            <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 font-mono text-[9px] text-[#8E968A]">
              <ShieldCheck className="h-3 w-3 shrink-0 text-[#C8FF2E]" />
              <span>{t.complianceSplitTag}</span>
            </div>

            {/* Peak-End Top-of-Wallet Nudge: Set JEK Card as Default in Apple Pay */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onSetApplePayDefault}
              className={`mt-3.5 flex w-full items-center justify-between gap-3 rounded-[20px] border p-3.5 text-left transition-colors ${
                applePayDefault
                  ? 'border-[#C8FF2E]/35 bg-[#C8FF2E]/[0.08]'
                  : 'border-white/[0.09] bg-[#141713] hover:border-white/[0.16]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] ${
                    applePayDefault
                      ? 'bg-[#C8FF2E]/20 text-[#C8FF2E]'
                      : 'bg-white/[0.06] text-[#DCE2D8]'
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[12.5px] font-semibold text-[#F2F5F0]">
                    {applePayDefault ? t.applePayConfirmedTitle : t.setApplePayTitle}
                  </div>
                  <div className="text-[10.5px] text-[#8B9387]">
                    {applePayDefault ? t.applePayConfirmedSub : t.setApplePaySub}
                  </div>
                </div>
              </div>

              {applePayDefault ? (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C8FF2E] text-[#090C06]">
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-white/[0.12] bg-white/[0.05] px-2.5 py-1 text-[10.5px] font-semibold text-[#EFF3EC]">
                  <Sparkles className="h-2.5 w-2.5 text-[#C8FF2E]" />
                  {t.setAction}
                </span>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={onClose}
              className="mt-3.5 flex h-[46px] w-full items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.07] font-display text-[14px] font-bold text-[#F5F8F3] hover:bg-white/[0.11]"
            >
              {t.doneAction}
            </motion.button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
