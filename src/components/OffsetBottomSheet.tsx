import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Smartphone, Sparkles, X, Zap } from 'lucide-react';
import type { AutoOffsetThreshold, CurrencyPockets, DrawBreakdown, Transaction } from '../types';
import { TOKENS } from '../theme/tokens';
import { useI18n } from '../i18n/I18nContext';
import {
  MIN_OFFSET_HKD,
  formatBreakdownSummary,
  formatHkd,
  formatOrigAmount,
  planCrossCurrencyDraw,
  round2,
} from '../utils/currency';

interface OffsetBottomSheetProps {
  transaction: Transaction | null;
  pockets: CurrencyPockets;
  spendableHkd: number;
  autoOffsetEnabled: boolean;
  autoOffsetThreshold: AutoOffsetThreshold;
  applePayDefault: boolean;
  onConfirmOffset: (tx: Transaction, amountHkd: number, draw: DrawBreakdown) => void;
  onToggleAutoOffset: (enabled: boolean) => void;
  onChangeThreshold: (threshold: AutoOffsetThreshold) => void;
  onSetApplePayDefault: () => void;
  onClose: () => void;
}

type SheetPhase = 'configure' | 'stamp' | 'success';

export const OffsetBottomSheet: React.FC<OffsetBottomSheetProps> = ({
  transaction,
  pockets,
  spendableHkd,
  autoOffsetEnabled,
  autoOffsetThreshold,
  applePayDefault,
  onConfirmOffset,
  onToggleAutoOffset,
  onChangeThreshold,
  onSetApplePayDefault,
  onClose,
}) => {
  const { t } = useI18n();
  const [phase, setPhase] = useState<SheetPhase>('configure');
  const [amountHkd, setAmountHkd] = useState<number>(0);
  const [confirmedDraw, setConfirmedDraw] = useState<DrawBreakdown | null>(null);
  const [confirmedTx, setConfirmedTx] = useState<Transaction | null>(null);

  const maxOffset = useMemo(() => {
    if (!transaction) return 0;
    const remTx = round2(Math.max(0, transaction.amountHkd - transaction.offsetHkd));
    return round2(Math.min(remTx, spendableHkd));
  }, [transaction, spendableHkd]);

  // Reset sheet whenever a new transaction opens
  useEffect(() => {
    if (transaction) {
      setPhase('configure');
      setConfirmedDraw(null);
      setConfirmedTx(transaction);
      const remTx = round2(Math.max(0, transaction.amountHkd - transaction.offsetHkd));
      setAmountHkd(round2(Math.min(remTx, spendableHkd)));
    }
  }, [transaction?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const liveDraw = useMemo(() => {
    if (!transaction) return null;
    return planCrossCurrencyDraw(pockets, amountHkd, transaction.currency);
  }, [transaction, pockets, amountHkd]);

  const activeTx = confirmedTx ?? transaction;

  const handleConfirm = () => {
    if (!transaction || !liveDraw || liveDraw.totalHkd < MIN_OFFSET_HKD) return;
    setConfirmedDraw(liveDraw);
    setConfirmedTx(transaction);
    setPhase('stamp');
    onConfirmOffset(transaction, liveDraw.totalHkd, liveDraw);
  };

  // Auto-advance from ~0.65s tactile stamp to Peak-End Success Sheet
  useEffect(() => {
    if (phase !== 'stamp') return;
    const timer = window.setTimeout(() => {
      setPhase('success');
    }, 660);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const halfAmount = round2(Math.max(MIN_OFFSET_HKD, Math.min(maxOffset, round2(maxOffset / 2))));
  const quickPills = [
    { id: 'full', label: t.quickFull, value: maxOffset, enabled: maxOffset >= MIN_OFFSET_HKD },
    {
      id: 'half',
      label: t.quickHalf,
      value: halfAmount,
      enabled: maxOffset >= 2 && Math.abs(halfAmount - maxOffset) > 0.05,
    },
    { id: 'ten', label: t.quickTen, value: 10, enabled: maxOffset >= 10 },
  ];

  const thresholds: { value: AutoOffsetThreshold; label: string }[] = [
    { value: 0, label: t.thresholdAll },
    { value: 10, label: t.thresholdTen },
    { value: 50, label: t.thresholdFifty },
  ];

  const isCoffee = activeTx?.merchantKey === 'coffee';
  const txMerchantInfo = transaction ? t.merchants[transaction.merchantKey] : null;

  return (
    <AnimatePresence>
      {transaction && (
        <div className="absolute inset-0 z-40 flex flex-col justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={phase === 'stamp' ? undefined : onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-[5px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={TOKENS.springs.sheet}
            className="relative z-10 flex max-h-[90%] flex-col overflow-y-auto screen-scroll rounded-t-[30px] border-t border-white/[0.12] bg-gradient-to-b from-[#1B1E19] to-[#10120F] px-5 pt-3 pb-7 shadow-[0_-24px_60px_rgba(0,0,0,0.88)]"
          >
            <div className="mx-auto mb-3.5 h-1 w-9 shrink-0 rounded-full bg-white/20" />

            <AnimatePresence mode="wait">
              {/* STAGE 1: CONFIGURE TAP-TO-OFFSET */}
              {phase === 'configure' && liveDraw && (
                <motion.div
                  key="configure"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8FF2E]">
                        {t.offsetEyebrow}
                      </span>
                      <h2 className="mt-0.5 font-display text-[18px] font-bold tracking-[-0.02em] text-[#F5F8F3]">
                        {txMerchantInfo
                          ? `${txMerchantInfo.name} · ${txMerchantInfo.location}`
                          : `${transaction.merchant} · ${transaction.location}`}
                      </h2>
                      <p className="text-[11.5px] text-[#8B9387] tabular-nums">
                        {t.eligibleSpendLabel(
                          formatOrigAmount(transaction.currency, transaction.amountOrig),
                          transaction.currency !== 'HKD' ? formatHkd(transaction.amountHkd) : undefined
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close offset sheet"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.09] bg-white/[0.04] text-[#A5AEA1] hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Amount Display & Quick Amount Pills */}
                  <div className="mt-4 rounded-[22px] border border-white/[0.08] bg-[#0C0E0B] p-4">
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-[36px] font-bold leading-none tracking-[-0.035em] text-[#F7FAF5] tabular-nums">
                        {formatHkd(amountHkd)}
                      </span>
                      <span className="font-mono text-[10.5px] text-[#8B9387] tabular-nums">
                        {t.maxLabel(formatHkd(maxOffset))}
                      </span>
                    </div>

                    {/* Tactile Range Slider */}
                    <div className="mt-4">
                      <input
                        type="range"
                        aria-label="Offset amount in HKD"
                        min={MIN_OFFSET_HKD}
                        max={Math.max(MIN_OFFSET_HKD, maxOffset)}
                        step={0.01}
                        value={amountHkd}
                        onChange={(e) => setAmountHkd(round2(Number(e.target.value)))}
                        className="jek-slider"
                      />
                      <div className="mt-1.5 flex justify-between font-mono text-[9.5px] text-[#6E766B] tabular-nums">
                        <span>HK$1.00</span>
                        <span>{formatHkd(maxOffset)}</span>
                      </div>
                    </div>

                    {/* Quick Pills */}
                    <div className="mt-3.5 flex items-center gap-2">
                      {quickPills.map((pill) => {
                        const selected = Math.abs(amountHkd - pill.value) < 0.02;
                        return (
                          <button
                            key={pill.id}
                            type="button"
                            disabled={!pill.enabled}
                            onClick={() => setAmountHkd(pill.value)}
                            className={`flex-1 rounded-full py-1.5 font-display text-[11.5px] font-bold transition-all ${
                              !pill.enabled
                                ? 'cursor-not-allowed border border-white/[0.05] bg-white/[0.02] text-[#4E554C]'
                                : selected
                                  ? 'bg-[#C8FF2E] text-[#090C06] shadow-[0_2px_10px_rgba(200,255,46,0.28)]'
                                  : 'border border-white/[0.1] bg-white/[0.04] text-[#DCE2D8] hover:border-white/20'
                            }`}
                          >
                            {pill.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Live Cross-Currency Draw Preview */}
                  <div className="mt-3.5 rounded-[20px] border border-white/[0.08] bg-[#141713] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#8B9387]">
                        {t.drawPreviewTitle}
                      </span>
                      <span className="shrink-0 whitespace-nowrap rounded-full border border-[#C8FF2E]/30 bg-[#C8FF2E]/[0.12] px-2 py-[1px] font-mono text-[9px] font-semibold text-[#C8FF2E]">
                        {t.fxZeroPill}
                      </span>
                    </div>

                    <p className="mt-2 font-mono text-[11px] leading-[1.55] text-[#E6ECE2] tabular-nums">
                      {formatBreakdownSummary(liveDraw)} ={' '}
                      <span className="font-semibold text-[#C8FF2E]">
                        {formatHkd(liveDraw.totalHkd)}
                      </span>
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {liveDraw.hkdUsed > 0 && (
                        <span className="rounded-full border border-white/[0.09] bg-white/[0.04] px-2 py-0.5 font-mono text-[9.5px] text-[#C8CFC4] tabular-nums">
                          HKD {formatHkd(liveDraw.hkdUsed)}
                        </span>
                      )}
                      {liveDraw.jpyUsed > 0 && (
                        <span className="rounded-full border border-white/[0.09] bg-white/[0.04] px-2 py-0.5 font-mono text-[9.5px] text-[#C8CFC4] tabular-nums">
                          JPY ¥{liveDraw.jpyUsed.toLocaleString('en-US')}
                        </span>
                      )}
                      {liveDraw.usdUsed > 0 && (
                        <span className="rounded-full border border-white/[0.09] bg-white/[0.04] px-2 py-0.5 font-mono text-[9.5px] text-[#C8CFC4] tabular-nums">
                          USD US${liveDraw.usdUsed.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 border-t border-white/[0.06] pt-2 text-[11px] text-[#8B9387] tabular-nums">
                      {t.remainingAfterOffset}{' '}
                      <span className="font-semibold text-[#F2F5F0]">
                        {formatHkd(liveDraw.remainingSpendableHkd)}
                      </span>
                      {liveDraw.nextPockets.HKD === 0 &&
                        liveDraw.nextPockets.JPY === 0 &&
                        liveDraw.nextPockets.USD > 0 && (
                          <span className="text-[#8B9387]">
                            {' '}
                            (US${liveDraw.nextPockets.USD.toFixed(2)})
                          </span>
                        )}
                    </div>
                  </div>

                  {/* Confirm CTA */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    disabled={liveDraw.totalHkd < MIN_OFFSET_HKD}
                    onClick={handleConfirm}
                    className="mt-4 flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] font-display text-[15px] font-extrabold tracking-[-0.015em] text-[#090C06] shadow-[0_8px_24px_rgba(200,255,46,0.3)] transition-colors hover:bg-[#D2FF54] disabled:opacity-40"
                  >
                    <span>{t.confirmOffsetCta(formatHkd(liveDraw.totalHkd))}</span>
                  </motion.button>
                </motion.div>
              )}

              {/* STAGE 2: ~0.65s TACTILE OFFSET STAMP FEEDBACK */}
              {phase === 'stamp' && confirmedDraw && (
                <motion.div
                  key="stamp"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                  className="flex min-h-[290px] flex-col items-center justify-center py-8"
                >
                  <motion.div
                    initial={{ scale: 1.55, rotate: -11, opacity: 0 }}
                    animate={{ scale: 1, rotate: -3.5, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 20, mass: 0.7 }}
                    className="rounded-[20px] border-[2.5px] border-[#C8FF2E] bg-[#C8FF2E]/[0.14] px-6 py-3.5 shadow-[0_0_38px_rgba(200,255,46,0.28)]"
                  >
                    <div className="flex items-center gap-2.5 font-mono text-[22px] font-bold tracking-[0.04em] text-[#C8FF2E] tabular-nums">
                      <Check className="h-6 w-6 stroke-[3]" />
                      <span>
                        {t.stampPrefix} -{formatHkd(confirmedDraw.totalHkd)}
                      </span>
                    </div>
                  </motion.div>
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.16, duration: 0.2 }}
                    className="mt-4 font-mono text-[11px] uppercase tracking-[0.1em] text-[#8E968A]"
                  >
                    {t.stampSub}
                  </motion.p>
                </motion.div>
              )}

              {/* STAGE 3: PEAK-END SUCCESS SHEET */}
              {phase === 'success' && confirmedDraw && activeTx && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  className="flex flex-col"
                >
                  {/* Refined Celebration Header */}
                  <div className="flex flex-col items-center text-center">
                    <motion.div
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={TOKENS.springs.detent}
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C8FF2E] text-[#090C06] shadow-[0_6px_22px_rgba(200,255,46,0.38)]"
                    >
                      <Check className="h-6 w-6 stroke-[3]" />
                    </motion.div>

                    <h2 className="mt-3 font-display text-[18px] font-bold leading-snug tracking-[-0.025em] text-[#F5F8F3] tabular-nums">
                      {isCoffee
                        ? t.peakEndCoffeeTitle(formatHkd(confirmedDraw.totalHkd))
                        : t.peakEndGenericTitle(formatHkd(confirmedDraw.totalHkd))}
                    </h2>
                    <p className="mt-1 text-[12px] text-[#9EA79A] tabular-nums">
                      {t.peakEndRemaining(formatHkd(confirmedDraw.remainingSpendableHkd))}
                    </p>
                  </div>

                  {/* Primary 1-Tap Retention Card: Turn on Auto-Offset */}
                  <div className="mt-4 rounded-[22px] border border-[#C8FF2E]/28 bg-gradient-to-b from-[#1E2419] to-[#131611] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#C8FF2E] text-[#090C06]">
                          <Zap className="h-4 w-4 fill-[#090C06]" />
                        </div>
                        <div>
                          <div className="text-[13.5px] font-bold text-[#F5F8F3]">
                            {t.turnOnAutoOffset}
                          </div>
                          <div className="text-[11px] text-[#9EA79A]">{t.turnOnAutoOffsetSub}</div>
                        </div>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={autoOffsetEnabled}
                        onClick={() => onToggleAutoOffset(!autoOffsetEnabled)}
                        className={`relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors ${
                          autoOffsetEnabled ? 'bg-[#C8FF2E]' : 'bg-white/[0.15]'
                        }`}
                      >
                        <motion.span
                          layout
                          transition={{ type: 'spring', stiffness: 460, damping: 30 }}
                          className={`absolute top-[3px] h-5 w-5 rounded-full ${
                            autoOffsetEnabled
                              ? 'left-[23px] bg-[#090C06]'
                              : 'left-[3px] bg-[#DCE2D8]'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Expandable Rule Controls when Auto-Offset is Enabled */}
                    <AnimatePresence initial={false}>
                      {autoOffsetEnabled && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3.5 border-t border-white/[0.08] pt-3">
                            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#8B9387]">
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
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Secondary Peak-End Nudge: Set JEK Card as Default in Apple Pay */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={onSetApplePayDefault}
                    className={`mt-2.5 flex w-full items-center justify-between gap-3 rounded-[20px] border p-3.5 text-left transition-colors ${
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

                  {/* Done Button */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={onClose}
                    className="mt-4 flex h-[48px] w-full items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.07] font-display text-[14px] font-bold text-[#F5F8F3] hover:bg-white/[0.11]"
                  >
                    {t.doneAction}
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
