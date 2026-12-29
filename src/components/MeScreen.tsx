import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BadgeCheck,
  Check,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react';
import type { AutoOffsetThreshold, FundingSourceId, Transaction } from '../types';
import { useI18n } from '../i18n/I18nContext';
import {
  MIN_OFFSET_HKD,
  formatEarnLabel,
  formatHkd,
  formatOrigAmount,
  round2,
} from '../utils/currency';
import { StatusPill } from './ActivityCard';

type LedgerFilter = 'all' | 'hsbc' | 'mc' | 'offsets';

interface MeScreenProps {
  transactions: Transaction[];
  spendableHkd: number;
  monthlySavedHkd: number;
  offsetCount: number;
  primaryFundingId: FundingSourceId;
  autoOffsetEnabled: boolean;
  autoOffsetThreshold: AutoOffsetThreshold;
  applePayDefault: boolean;
  isDesktop: boolean;
  onOpenPoolSheet: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onToggleAutoOffset: (enabled: boolean) => void;
  onChangeThreshold: (threshold: AutoOffsetThreshold) => void;
  onToggleApplePayDefault: () => void;
}

/**
 * Account-Scoped `Me` (`我`) Module — 4 Business Domains:
 * 1. Identity Header (`Alex Chan · JEK Platinum · KYC Verified`)
 * 2. Global Monthly Summary Bento + Per-Card Spend Breakdown Bar
 * 3. Complete All-Card Transaction Ledger (`All | HSBC **9485 | MC **9405 | Offsets`)
 * 4. Account Redemption & Payment Preferences + Terms & Settlement Disclosures
 */
export const MeScreen: React.FC<MeScreenProps> = ({
  transactions,
  spendableHkd,
  monthlySavedHkd,
  offsetCount,
  primaryFundingId,
  autoOffsetEnabled,
  autoOffsetThreshold,
  applePayDefault,
  isDesktop,
  onOpenPoolSheet,
  onSelectTransaction,
  onToggleAutoOffset,
  onChangeThreshold,
  onToggleApplePayDefault,
}) => {
  const { lang, setLang, t } = useI18n();
  const [ledgerFilter, setLedgerFilter] = useState<LedgerFilter>('all');
  const [termsOpen, setTermsOpen] = useState(false);

  // Per-Card Spend Breakdown (excludes refunds & unposted pre-auth holds)
  const breakdown = useMemo(() => {
    const settled = transactions.filter((tx) => !tx.isRefund && tx.status !== 'pre-auth');
    const hsbcNet = round2(
      settled
        .filter((tx) => tx.fundingSourceId === 'hsbc-visa')
        .reduce((acc, tx) => acc + Math.max(0, tx.amountHkd - tx.offsetHkd), 0)
    );
    const mcNet = round2(
      settled
        .filter((tx) => tx.fundingSourceId === 'mc-usd')
        .reduce((acc, tx) => acc + Math.max(0, tx.amountHkd - tx.offsetHkd), 0)
    );
    const jekashOffset = round2(settled.reduce((acc, tx) => acc + tx.offsetHkd, 0));
    const totalGross = round2(hsbcNet + mcNet + jekashOffset);
    const safeDenom = totalGross > 0 ? totalGross : 1;

    return {
      hsbcNet,
      mcNet,
      jekashOffset,
      totalGross,
      hsbcPct: Math.round((hsbcNet / safeDenom) * 100),
      mcPct: Math.round((mcNet / safeDenom) * 100),
      offsetPct: Math.max(0, 100 - Math.round((hsbcNet / safeDenom) * 100) - Math.round((mcNet / safeDenom) * 100)),
    };
  }, [transactions]);

  const filteredLedger = useMemo(() => {
    if (ledgerFilter === 'hsbc') {
      return transactions.filter((tx) => tx.fundingSourceId === 'hsbc-visa');
    }
    if (ledgerFilter === 'mc') {
      return transactions.filter((tx) => tx.fundingSourceId === 'mc-usd');
    }
    if (ledgerFilter === 'offsets') {
      return transactions.filter((tx) => tx.offsetHkd > 0);
    }
    return transactions;
  }, [transactions, ledgerFilter]);

  const thresholds: { value: AutoOffsetThreshold; label: string }[] = [
    { value: 0, label: t.thresholdShortAll },
    { value: 10, label: t.thresholdTen },
    { value: 50, label: t.thresholdFifty },
  ];

  const filters: { id: LedgerFilter; label: string }[] = [
    { id: 'all', label: t.ledgerFilters.all },
    { id: 'hsbc', label: t.ledgerFilters.hsbc },
    { id: 'mc', label: t.ledgerFilters.mc },
    { id: 'offsets', label: t.ledgerFilters.offsets },
  ];

  const canOffset = spendableHkd >= MIN_OFFSET_HKD;

  return (
    <div className="flex flex-col gap-3.5 px-4 pb-28">
      {/* DOMAIN 1 — Identity Header */}
      <div className="flex items-center justify-between gap-2 px-0.5 pt-0.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-gradient-to-b from-[#232720] to-[#131612] font-display text-[13.5px] font-bold tracking-[-0.02em] text-[#F5F8F3]">
            AC
          </div>
          <div>
            <div className="font-display text-[15.5px] font-bold leading-tight tracking-[-0.02em] text-[#F5F8F3]">
              {t.accountName}
            </div>
            <div className="mt-1 inline-flex items-center gap-1 rounded-full border border-white/[0.09] bg-white/[0.04] px-2 py-[2px] font-mono text-[9px] font-medium text-[#B6BDB2]">
              <BadgeCheck className="h-3 w-3 text-[#C8FF2E]" />
              <span>{t.accountVerifiedBadge}</span>
            </div>
          </div>
        </div>

        <span className="shrink-0 whitespace-nowrap rounded-full border border-white/[0.08] bg-white/[0.035] px-2 py-1 font-mono text-[9px] text-[#9EA79A]">
          {t.fundingShortLabels[primaryFundingId]}
        </span>
      </div>

      {/* DOMAIN 2 — Global Monthly Summary Bento + Per-Card Spend Breakdown */}
      <div className="flex flex-col gap-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          {/* Left Bento Tile: Acid-Lime Saved This Month */}
          <div className="flex min-h-[126px] flex-col justify-between rounded-[24px] bg-[#C8FF2E] p-3.5 text-[#090C06] shadow-[0_12px_28px_rgba(200,255,46,0.16)]">
            <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#090C06]/65">
              {t.savedThisMonthLabel}
            </span>

            <div
              aria-label={formatHkd(monthlySavedHkd)}
              className="my-1 font-display text-[24px] font-extrabold leading-none tracking-[-0.035em] text-[#090C06] tabular-nums"
            >
              {formatHkd(monthlySavedHkd)}
            </div>

            <span className="inline-flex w-fit items-center rounded-full bg-[#090C06]/12 px-2 py-0.5 font-mono text-[9px] font-bold text-[#090C06] tabular-nums">
              {t.offsetsCount(offsetCount)}
            </span>
          </div>

          {/* Right Bento Tile: Total Card Spend + Quick Tap into Unified JEKash Pool */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onOpenPoolSheet}
            className="basalt-card group flex min-h-[126px] flex-col justify-between rounded-[24px] p-3.5 text-left transition-colors hover:border-white/[0.15]"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="font-mono text-[9.5px] font-semibold tracking-[0.04em] text-[#8B9387]">
                {t.totalCardSpendLabel}
              </span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#6E766B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#C8FF2E]" />
            </div>

            <div className="my-1 font-display text-[24px] font-bold leading-none tracking-[-0.035em] text-[#F5F8F3] tabular-nums">
              {formatHkd(breakdown.totalGross)}
            </div>

            <div className="truncate font-mono text-[9px] font-semibold text-[#C8FF2E] tabular-nums">
              {t.poolAvailableTiny(formatHkd(spendableHkd))}
            </div>
          </motion.button>
        </div>

        {/* Per-Card Spend Breakdown Card */}
        <div className="basalt-card-soft rounded-[22px] p-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.11em] text-[#8B9387]">
              {t.perCardBreakdownTitle}
            </span>
            <span className="font-mono text-[9.5px] text-[#7A8277] tabular-nums">
              {formatHkd(breakdown.totalGross)}
            </span>
          </div>

          {/* Disciplined Stacked Breakdown Bar */}
          <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-white/[0.06] gap-[2px]">
            {breakdown.hsbcPct > 0 && (
              <div
                style={{ width: `${breakdown.hsbcPct}%` }}
                className="h-full rounded-l-full bg-[#DCE2D8]"
              />
            )}
            {breakdown.mcPct > 0 && (
              <div
                style={{ width: `${breakdown.mcPct}%` }}
                className="h-full bg-[#738096]"
              />
            )}
            {breakdown.offsetPct > 0 && (
              <div
                style={{ width: `${breakdown.offsetPct}%` }}
                className="h-full rounded-r-full bg-[#C8FF2E]"
              />
            )}
          </div>

          {/* Compact 3-Row Legend */}
          <div className="mt-2.5 flex flex-col gap-1.5 text-[11px] tabular-nums">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#DCE2D8]">
                <span className="h-2 w-2 rounded-full bg-[#DCE2D8]" />
                {t.fundingFullLabels['hsbc-visa']}
              </span>
              <span className="font-mono text-[10.5px] text-[#C8CFC4]">
                {formatHkd(breakdown.hsbcNet)}{' '}
                <span className="text-[#7A8277]">({breakdown.hsbcPct}%)</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#C8CFC4]">
                <span className="h-2 w-2 rounded-full bg-[#738096]" />
                {t.fundingFullLabels['mc-usd']}
              </span>
              <span className="font-mono text-[10.5px] text-[#C8CFC4]">
                {formatHkd(breakdown.mcNet)}{' '}
                <span className="text-[#7A8277]">({breakdown.mcPct}%)</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#C8FF2E]">
                <span className="h-2 w-2 rounded-full bg-[#C8FF2E]" />
                {t.jekashOffsetLegend}
              </span>
              <span className="font-mono text-[10.5px] font-semibold text-[#C8FF2E]">
                -{formatHkd(breakdown.jekashOffset)}{' '}
                <span className="font-normal text-[#9EA79A]">({breakdown.offsetPct}%)</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* DOMAIN 3 — Complete All-Card Transaction Ledger */}
      <div className="basalt-card-soft rounded-[24px] p-3.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <span className="font-display text-[13.5px] font-bold tracking-[-0.015em] text-[#EFF3EC]">
            {t.allTransactionsTitle}
          </span>
          <span className="font-mono text-[10px] text-[#7A8277] tabular-nums">
            {t.spendsCount(filteredLedger.length)}
          </span>
        </div>

        {/* Interactive Ledger Filter Pills */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto screen-scroll pb-1">
          {filters.map((f) => {
            const active = ledgerFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setLedgerFilter(f.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[9.5px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#C8FF2E] text-[#090C06]'
                    : 'border border-white/[0.08] bg-white/[0.035] text-[#9EA79A] hover:text-white'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Complete Scrollable Ledger Rows */}
        <div className="mt-1.5 flex max-h-[250px] flex-col overflow-y-auto screen-scroll pr-0.5">
          {filteredLedger.length === 0 ? (
            <div className="py-5 text-center text-[11px] text-[#7A8277]">{t.ledgerEmptyHint}</div>
          ) : (
            filteredLedger.map((tx) => {
              const m = t.merchants[tx.merchantKey];
              const isOffsetDone = tx.offsetHkd > 0;
              const isPreAuth = tx.status === 'pre-auth';
              const isRefund = Boolean(tx.isRefund || tx.status === 'refunded');
              const isOffsettable = !isOffsetDone && !isPreAuth && !isRefund && canOffset;
              const netPaid = round2(Math.max(0, tx.amountHkd - tx.offsetHkd));

              return (
                <div
                  key={tx.id}
                  onClick={() => {
                    if (isOffsettable) onSelectTransaction(tx);
                  }}
                  role={isOffsettable ? 'button' : undefined}
                  className={`flex items-center justify-between gap-2 border-b border-white/[0.05] py-2.5 last:border-b-0 ${
                    isOffsettable ? 'cursor-pointer rounded-[10px] px-1 hover:bg-white/[0.025]' : 'px-1'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="truncate text-[12px] font-semibold text-[#F1F4EE]">
                        {m.name} · {m.location}
                      </span>
                      <StatusPill status={tx.status} />
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-[#7D857A] tabular-nums">
                      <span className="font-mono text-[9.5px] text-[#90988C]">
                        {t.fundingShortLabels[tx.fundingSourceId]}
                      </span>
                      <span>· {t.timeLabels[tx.timeKey]}</span>
                      {isOffsetDone && (
                        <span className="font-mono text-[9.5px] font-semibold text-[#C8FF2E]">
                          · {t.netPaidInline(formatHkd(netPaid))}
                        </span>
                      )}
                      {isRefund && (
                        <span className="text-[#9EA79A]">· {t.refundRecreditedHint}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-0.5 tabular-nums">
                    <span
                      className={`text-[12px] font-semibold ${
                        isRefund ? 'text-[#C8FF2E]' : 'text-[#EFF3EC]'
                      }`}
                    >
                      {isRefund
                        ? `+${formatOrigAmount(tx.currency, tx.amountOrig)}`
                        : `-${formatOrigAmount(tx.currency, tx.amountOrig)}`}
                    </span>
                    {isOffsetDone ? (
                      <span className="font-mono text-[9px] font-semibold text-[#C8FF2E]">
                        {t.offsetDoneInline(formatHkd(tx.offsetHkd))}
                      </span>
                    ) : tx.earnOrig > 0 ? (
                      <span className="font-mono text-[9px] font-semibold text-[#C8FF2E]">
                        {formatEarnLabel(tx.earnCurrency, tx.earnOrig)}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* DOMAIN 4 — Account Redemption & Payment Preferences + Terms */}
      <div className="flex flex-col gap-2">
        <span className="px-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7E867B]">
          {t.redemptionPaymentsEyebrow}
        </span>

        <div className="basalt-card overflow-hidden rounded-[24px]">
          {/* Row 1: Priority Auto-Apply JEKash */}
          <div className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] bg-[#C8FF2E]/15 text-[#C8FF2E]">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[13px] font-semibold text-[#F5F8F3]">
                    {t.priorityAutoApplyTitle}
                  </div>
                  <div className="text-[10.5px] text-[#8B9387]">{t.priorityAutoApplySub}</div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={autoOffsetEnabled}
                onClick={() => onToggleAutoOffset(!autoOffsetEnabled)}
                className={`relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors ${
                  autoOffsetEnabled ? 'bg-[#C8FF2E]' : 'bg-white/[0.14]'
                }`}
              >
                <motion.span
                  layout
                  transition={{ type: 'spring', stiffness: 460, damping: 30 }}
                  className={`absolute top-[3px] h-5 w-5 rounded-full ${
                    autoOffsetEnabled ? 'left-[23px] bg-[#090C06]' : 'left-[3px] bg-[#DCE2D8]'
                  }`}
                />
              </button>
            </div>

            <AnimatePresence initial={false}>
              {autoOffsetEnabled && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 flex gap-1.5 pt-0.5">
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
                              : 'border border-white/[0.08] bg-white/[0.04] text-[#9EA79A] hover:text-white'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mx-4 h-px bg-white/[0.07]" />

          {/* Row 2: Apple Pay Default Card with honest iOS Wallet guidance */}
          <button
            type="button"
            onClick={onToggleApplePayDefault}
            className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-white/[0.02]"
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] ${
                  applePayDefault
                    ? 'bg-[#C8FF2E]/15 text-[#C8FF2E]'
                    : 'bg-white/[0.06] text-[#DCE2D8]'
                }`}
              >
                <Smartphone className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[13px] font-semibold text-[#F5F8F3]">
                  {t.applePayCardTitle}
                </div>
                <div className="text-[10.5px] text-[#8B9387]">
                  {applePayDefault ? t.applePayActiveSub : t.applePayGuidanceSub}
                </div>
              </div>
            </div>

            {applePayDefault ? (
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#C8FF2E]/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#C8FF2E]">
                <Check className="h-3 w-3 stroke-[3]" />
                {t.applePayDefaultCheckPill.replace(' ✓', '')}
              </span>
            ) : (
              <span className="shrink-0 whitespace-nowrap rounded-full border border-white/[0.12] bg-white/[0.05] px-2.5 py-1 font-mono text-[10px] font-medium text-[#DCE2D8]">
                {t.applePaySetDefaultPill}
              </span>
            )}
          </button>
        </div>

        {/* Compact Collapsible Terms & Settlement Rules */}
        <div className="basalt-card-soft overflow-hidden rounded-[20px]">
          <button
            type="button"
            onClick={() => setTermsOpen((prev) => !prev)}
            aria-expanded={termsOpen}
            className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
          >
            <span className="flex items-center gap-2 text-[11.5px] font-medium text-[#C8CFC4]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#C8FF2E]" />
              {t.termsAccordionTitle}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-[#848C80] transition-transform ${
                termsOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {termsOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden border-t border-white/[0.06] px-4 py-3 text-[11px] leading-[1.55] text-[#8E968A]"
              >
                <p>
                  <strong className="text-[#DCE2D8]">{t.clause53Lead}</strong> {t.clause53Body}
                </p>
                <p className="mt-2">
                  <strong className="text-[#DCE2D8]">{t.clause54Lead}</strong> {t.clause54Body}
                </p>
                <p className="mt-2">
                  <strong className="text-[#DCE2D8]">{t.authRuleLead}</strong> {t.authRuleBody}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Discreet Mobile-Only Language Footer Pill */}
        {!isDesktop && (
          <div className="flex items-center justify-center pt-1">
            <div className="inline-flex items-center rounded-full border border-white/[0.09] bg-[#121511] p-0.5">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold transition-colors ${
                  lang === 'en' ? 'bg-[#C8FF2E] text-[#090C06]' : 'text-[#848C80]'
                }`}
              >
                {t.langEn}
              </button>
              <button
                type="button"
                onClick={() => setLang('zh-HK')}
                className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold transition-colors ${
                  lang === 'zh-HK' ? 'bg-[#C8FF2E] text-[#090C06]' : 'text-[#848C80]'
                }`}
              >
                {t.langZh}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
