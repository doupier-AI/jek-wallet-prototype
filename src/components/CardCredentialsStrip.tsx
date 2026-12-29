import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Eye, EyeOff, Lock } from 'lucide-react';
import type { FundingSourceId, JekCardItem } from '../types';
import { useI18n } from '../i18n/I18nContext';

interface CardCredentialsStripProps {
  card: JekCardItem;
  primaryFundingId: FundingSourceId;
  revealed: boolean;
  onToggleReveal: () => void;
  onSetPrimaryFunding: (id: FundingSourceId) => void;
}

/**
 * Realistic Card-Scoped Credentials Strip sitting directly underneath the card stack:
 * - Card 1 (JEK Platinum JCB): Masked/Revealed PAN + Expiry + CVV + Eye toggle + 1-Tap Copy
 * - Card 2 / 3 (Linked Funding Sources): Tokenized privacy notice + 1-Tap Set Primary Funding
 */
export const CardCredentialsStrip: React.FC<CardCredentialsStripProps> = ({
  card,
  primaryFundingId,
  revealed,
  onToggleReveal,
  onSetPrimaryFunding,
}) => {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopyPan = async () => {
    const pan = card.fullPan ?? card.maskedPan;
    try {
      await navigator.clipboard.writeText(pan);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = pan;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  if (card.kind === 'smart') {
    return (
      <div className="mx-4 mb-3 flex items-center justify-between gap-2 rounded-[18px] border border-white/[0.08] bg-[#131612] px-3.5 py-2.5">
        <div className="flex min-w-0 flex-col gap-0.5 font-mono tabular-nums">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.04em] text-[#EFF3EC]">
            <span className="truncate">{revealed && card.fullPan ? card.fullPan : card.maskedPan}</span>
          </div>
          <div className="flex items-center gap-3 text-[9.5px] text-[#848C80]">
            <span>
              {t.credExpiryLabel} <strong className="font-medium text-[#C8CFC4]">{card.expiry}</strong>
            </span>
            <span>
              {t.credCvvLabel}{' '}
              <strong className="font-medium text-[#C8CFC4]">
                {revealed && card.cvv ? card.cvv : '•••'}
              </strong>
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onToggleReveal}
            aria-label={revealed ? t.credHideAria : t.credRevealAria}
            className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
              revealed
                ? 'border-[#C8FF2E]/40 bg-[#C8FF2E]/15 text-[#C8FF2E]'
                : 'border-white/[0.1] bg-white/[0.04] text-[#B6BDB2] hover:text-white'
            }`}
          >
            {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={handleCopyPan}
            className={`inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 font-mono text-[10px] font-semibold transition-colors ${
              copied
                ? 'border-[#C8FF2E]/45 bg-[#C8FF2E] text-[#090C06]'
                : 'border-white/[0.1] bg-white/[0.05] text-[#DCE2D8] hover:border-[#C8FF2E]/35'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 stroke-[3]" />
                <span>{t.credCopiedBtn.replace(' ✓', '')}</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 text-[#C8FF2E]" />
                <span>{t.credCopyBtn}</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    );
  }

  const fundingId = card.fundingId ?? 'hsbc-visa';
  const isActiveFunding = primaryFundingId === fundingId;

  return (
    <div className="mx-4 mb-3 flex items-center justify-between gap-2.5 rounded-[18px] border border-white/[0.08] bg-[#131612] px-3.5 py-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] bg-white/[0.05] text-[#8B9387]">
          <Lock className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-[11px] font-semibold text-[#E6ECE2]">
            {t.credTokenizedTitle}
          </div>
          <div className="truncate text-[9.5px] text-[#7D857A]">{t.credTokenizedSub}</div>
        </div>
      </div>

      {isActiveFunding ? (
        <span className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#C8FF2E]/40 bg-[#C8FF2E]/15 px-2.5 font-mono text-[9.5px] font-semibold text-[#C8FF2E]">
          <Check className="h-3 w-3 stroke-[3]" />
          {t.activeFundingPill.replace(' ✓', '')}
        </span>
      ) : (
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => onSetPrimaryFunding(fundingId)}
          className="inline-flex h-7 shrink-0 items-center whitespace-nowrap rounded-full bg-[#C8FF2E] px-2.5 font-display text-[10px] font-extrabold text-[#090C06] shadow-[0_3px_12px_rgba(200,255,46,0.22)]"
        >
          {t.setPrimaryFundingBtn}
        </motion.button>
      )}
    </div>
  );
};
