import React from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Car,
  Check,
  ChevronRight,
  Coffee,
  Plane,
  RotateCcw,
  ShoppingBag,
  Store,
  Zap,
} from 'lucide-react';
import type { FundingSourceId, MerchantIconKind, Transaction, TxStatus } from '../types';
import { useI18n } from '../i18n/I18nContext';
import {
  MIN_OFFSET_HKD,
  formatEarnLabel,
  formatHkd,
  formatOrigAmount,
  round2,
} from '../utils/currency';

interface ActivityCardProps {
  transactions: Transaction[];
  spendableHkd: number;
  /** When set, shows card-scoped activity for that funding source */
  filterFundingId?: FundingSourceId;
  /** Max rows to show in Wallet card (rest live in Me Complete Ledger) */
  maxRows?: number;
  onSelectTransaction: (tx: Transaction) => void;
  onOpenPoolSheet: () => void;
  onSeeAllLedger?: () => void;
}

const MerchantGlyph: React.FC<{ kind: MerchantIconKind; active?: boolean }> = ({
  kind,
  active = false,
}) => {
  const cls = `h-[15px] w-[15px] ${active ? 'text-[#DCE2D8]' : 'text-[#A6AEA3]'}`;
  switch (kind) {
    case 'coffee':
      return <Coffee className={cls} strokeWidth={1.8} />;
    case 'bag':
      return <ShoppingBag className={cls} strokeWidth={1.8} />;
    case 'store':
    case 'convenience':
      return <Store className={cls} strokeWidth={1.8} />;
    case 'car':
      return <Car className={cls} strokeWidth={1.8} />;
    case 'plane':
      return <Plane className={cls} strokeWidth={1.8} />;
    case 'hotel':
      return <Building2 className={cls} strokeWidth={1.8} />;
    case 'refund':
      return <RotateCcw className={cls} strokeWidth={1.8} />;
  }
};

export const StatusPill: React.FC<{ status: TxStatus }> = ({ status }) => {
  const { t } = useI18n();
  const styles: Record<TxStatus, string> = {
    posted: 'border-white/[0.08] bg-white/[0.04] text-[#8E968A]',
    authorized: 'border-[#C8FF2E]/30 bg-[#C8FF2E]/[0.1] text-[#C8FF2E]',
    'pre-auth': 'border-amber-400/30 bg-amber-400/[0.1] text-amber-300/90',
    refunded: 'border-white/[0.14] bg-white/[0.07] text-[#DCE2D8]',
  };
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-1.5 py-[1px] font-mono text-[8.5px] font-medium ${styles[status]}`}
    >
      {t.statusLabels[status]}
    </span>
  );
};

export const ActivityCard: React.FC<ActivityCardProps> = ({
  transactions,
  spendableHkd,
  filterFundingId,
  maxRows = 4,
  onSelectTransaction,
  onOpenPoolSheet,
  onSeeAllLedger,
}) => {
  const { t } = useI18n();
  const canOffset = spendableHkd >= MIN_OFFSET_HKD;

  const scoped = filterFundingId
    ? transactions.filter((tx) => tx.fundingSourceId === filterFundingId)
    : transactions;

  const visible = scoped.slice(0, maxRows);

  const title = filterFundingId
    ? t.filteredActivityTitle(t.fundingShortLabels[filterFundingId])
    : t.recentActivity;

  return (
    <div className="basalt-card-soft mx-4 flex flex-col rounded-[26px] p-[16px_17px_14px]">
      <div className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
        <span className="font-display text-[14px] font-semibold tracking-[-0.015em] text-[#EFF3EC]">
          {title}
        </span>

        {onSeeAllLedger ? (
          <button
            type="button"
            onClick={onSeeAllLedger}
            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#8B9387] transition-colors hover:text-[#C8FF2E]"
          >
            <span>{t.seeAllLedger}</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        ) : (
          <span className="text-[11px] font-medium text-[#848C80]">
            {t.spendsCount(scoped.length)}
          </span>
        )}
      </div>

      <div className="flex flex-col">
        {visible.map((tx) => {
          const isOffsetDone = tx.offsetHkd > 0;
          const isPreAuth = tx.status === 'pre-auth';
          const isRefund = Boolean(tx.isRefund || tx.status === 'refunded');
          const isOffsettable = !isOffsetDone && !isPreAuth && !isRefund;
          const remainingEligible = round2(Math.max(0, tx.amountHkd - tx.offsetHkd));
          const maxApplicable = round2(Math.min(remainingEligible, spendableHkd));
          const showPrimaryCta = isOffsettable && Boolean(tx.featured);
          const netPaid = round2(Math.max(0, tx.amountHkd - tx.offsetHkd));
          const m = t.merchants[tx.merchantKey];
          const merchantDisplay = `${m.name} · ${m.location}`;
          const timeDisplay = t.timeLabels[tx.timeKey];
          const sourceShort = t.fundingShortLabels[tx.fundingSourceId];

          const handleRowClick = () => {
            if (!isOffsettable) return;
            if (!canOffset) {
              onOpenPoolSheet();
              return;
            }
            onSelectTransaction(tx);
          };

          return (
            <motion.div
              key={tx.id}
              layout
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={handleRowClick}
              role={isOffsettable ? 'button' : undefined}
              tabIndex={isOffsettable ? 0 : undefined}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && isOffsettable) {
                  e.preventDefault();
                  handleRowClick();
                }
              }}
              className={`group flex items-center justify-between gap-2.5 border-b border-white/[0.055] py-[10px] px-0.5 last:border-b-0 last:pb-0.5 first:pt-1 transition-colors ${
                isOffsettable ? 'cursor-pointer rounded-[12px] hover:bg-white/[0.02]' : ''
              } ${isPreAuth ? 'opacity-80' : ''}`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <div
                  className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[12px] border ${
                    showPrimaryCta && canOffset
                      ? 'border-[#C8FF2E]/25 bg-gradient-to-b from-[#242A1E] to-[#171B14]'
                      : isOffsetDone
                        ? 'border-[#C8FF2E]/20 bg-[#1B2017]'
                        : 'border-white/[0.075] bg-gradient-to-b from-[#222620] to-[#171A15]'
                  }`}
                >
                  <MerchantGlyph kind={tx.icon} active={showPrimaryCta || isOffsetDone} />
                </div>

                <div className="flex min-w-0 flex-col gap-[2.5px]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="truncate text-[12.5px] font-semibold tracking-[-0.015em] text-[#F1F4EE]">
                      {merchantDisplay}
                    </span>
                    <StatusPill status={tx.status} />
                  </div>

                  {/* Sub-row copy tailored to transaction status & offset state */}
                  {isPreAuth ? (
                    <span className="truncate text-[10.5px] text-amber-300/75">
                      {t.preAuthPendingHint}
                    </span>
                  ) : isRefund ? (
                    <span className="truncate text-[10.5px] text-[#9EA79A]">
                      {t.refundRecreditedHint}
                    </span>
                  ) : isOffsetDone && tx.offsetMode === 'auto' ? (
                    <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#C8FF2E]/[0.13] px-1.5 py-[1px] font-mono text-[9px] font-semibold text-[#C8FF2E]">
                        <Zap className="h-2.5 w-2.5 fill-[#C8FF2E]" />
                        {t.autoSavedBadge(formatHkd(tx.offsetHkd))}
                      </span>
                      <span className="text-[10.5px] text-[#9EA79A]">
                        {t.netPaidInline(formatHkd(netPaid))}
                      </span>
                    </div>
                  ) : isOffsetDone ? (
                    <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                      <span className="inline-flex items-center gap-0.5 whitespace-nowrap font-mono text-[9.5px] font-semibold text-[#C8FF2E]">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        {t.offsetDoneInline(formatHkd(tx.offsetHkd))}
                      </span>
                      <span className="text-[10.5px] text-[#9EA79A]">
                        · {t.netPaidInline(formatHkd(netPaid))}
                      </span>
                    </div>
                  ) : showPrimaryCta ? (
                    <div className="flex items-center gap-1.5 tabular-nums">
                      <span className="text-[11px] font-medium text-[#C4CBC0]">
                        {formatOrigAmount(tx.currency, tx.amountOrig)}
                      </span>
                      <span className="whitespace-nowrap font-mono text-[9.5px] font-semibold text-[#C8FF2E]">
                        {formatEarnLabel(tx.earnCurrency, tx.earnOrig, tx.ratePct)}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 truncate text-[10.5px] text-[#778074] tabular-nums">
                      <span>{timeDisplay}</span>
                      {!filterFundingId && (
                        <span className="font-mono text-[9.5px] text-[#6E766B]">
                          · {t.viaFundingTag(sourceShort)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Vivid Offset CTA pill OR Amount + Earn */}
              {showPrimaryCta ? (
                <motion.button
                  type="button"
                  whileTap={canOffset ? { scale: 0.94 } : undefined}
                  disabled={!canOffset}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (canOffset) onSelectTransaction(tx);
                  }}
                  className={`inline-flex h-[29px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-[11px] font-display text-[10.5px] font-extrabold tracking-[-0.015em] tabular-nums transition-all ${
                    canOffset
                      ? 'bg-[#C8FF2E] text-[#090C06] shadow-[0_4px_14px_rgba(200,255,46,0.24)] hover:bg-[#D2FF54]'
                      : 'cursor-not-allowed border border-white/[0.08] bg-white/[0.04] text-[#666E63]'
                  }`}
                >
                  {canOffset
                    ? t.offsetCta(formatHkd(maxApplicable, false))
                    : t.minHkd1Pill}
                </motion.button>
              ) : (
                <div className="flex shrink-0 flex-col items-end gap-[2px] tabular-nums">
                  <span
                    className={`text-[12.5px] font-semibold tracking-[-0.01em] ${
                      isRefund
                        ? 'text-[#C8FF2E]'
                        : isOffsetDone
                          ? 'text-[#B6BDB2]'
                          : 'text-[#F3F6F0]'
                    }`}
                  >
                    {isRefund
                      ? `+${formatOrigAmount(tx.currency, tx.amountOrig)}`
                      : `-${formatOrigAmount(tx.currency, tx.amountOrig)}`}
                  </span>
                  {tx.earnOrig > 0 && !isRefund && (
                    <span className="font-mono text-[9.5px] font-semibold text-[#C8FF2E]">
                      {formatEarnLabel(tx.earnCurrency, tx.earnOrig)}
                    </span>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
