import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Zap } from 'lucide-react';
import type { FundingSourceId, JekCardItem, Transaction } from '../types';
import { useI18n } from '../i18n/I18nContext';
import { formatHkd, round2 } from '../utils/currency';

interface FundingCardSummaryCardProps {
  card: JekCardItem;
  transactions: Transaction[];
  onBackToJekCard: () => void;
}

/**
 * Card-Scoped Funding Source Summary Card rendered in Wallet whenever Card 2 (HSBC Visa **9485)
 * or Card 3 (Mastercard **9405) is active in the card stack.
 */
export const FundingCardSummaryCard: React.FC<FundingCardSummaryCardProps> = ({
  card,
  transactions,
  onBackToJekCard,
}) => {
  const { t } = useI18n();
  const fundingId: FundingSourceId = card.fundingId ?? 'hsbc-visa';
  const cardTxs = transactions.filter((tx) => tx.fundingSourceId === fundingId);

  const monthlyRoutedSpend = round2(
    cardTxs
      .filter((tx) => !tx.isRefund && tx.status !== 'pre-auth')
      .reduce((acc, tx) => acc + Math.max(0, tx.amountHkd - tx.offsetHkd), 0)
  );
  const jekashEarned = round2(
    cardTxs.filter((tx) => !tx.isRefund).reduce((acc, tx) => acc + tx.earnHkd, 0)
  );

  return (
    <motion.div
      key={card.id}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className="basalt-card mx-4 mb-3.5 flex flex-col gap-3 rounded-[26px] p-[17px_19px]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#8B9387]">
          {t.fundingSummaryEyebrow}
        </span>
        <button
          type="button"
          onClick={onBackToJekCard}
          className="inline-flex items-center gap-1 whitespace-nowrap font-mono text-[10px] font-semibold text-[#C8FF2E] hover:underline"
        >
          <ArrowLeft className="h-3 w-3" />
          {t.backToJekCard}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 tabular-nums">
        <div className="rounded-[16px] border border-white/[0.07] bg-[#0C0E0B] p-3">
          <div className="text-[10px] text-[#848C80]">{t.monthlyRoutedSpend}</div>
          <div className="mt-1 font-display text-[20px] font-bold leading-none tracking-[-0.03em] text-[#F5F8F3]">
            {formatHkd(monthlyRoutedSpend)}
          </div>
        </div>

        <div className="rounded-[16px] border border-white/[0.07] bg-[#0C0E0B] p-3">
          <div className="text-[10px] text-[#848C80]">{t.jekashEarnedViaCard}</div>
          <div className="mt-1 font-display text-[20px] font-bold leading-none tracking-[-0.03em] text-[#C8FF2E]">
            +{formatHkd(jekashEarned)}
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-[14px] border border-[#C8FF2E]/20 bg-[#C8FF2E]/[0.05] px-3 py-2 text-[10.5px] leading-[1.45] text-[#B6BDB2]">
        <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 fill-[#C8FF2E] text-[#C8FF2E]" />
        <span>{t.fundingAutoApplyNote}</span>
      </div>
    </motion.div>
  );
};
