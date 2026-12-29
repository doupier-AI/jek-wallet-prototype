import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Car, Coffee, Play, RotateCcw, SlidersHorizontal, Store, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export interface QuickTriggerActionsProps {
  onSimulateCoffee: () => void;
  onSimulateTaxi: () => void;
  onSimulateSevenEleven: () => void;
  onReplayDropHook: () => void;
  onResetDemo: () => void;
  onAfterAction?: () => void;
}

export const QuickTriggerActions: React.FC<QuickTriggerActionsProps> = ({
  onSimulateCoffee,
  onSimulateTaxi,
  onSimulateSevenEleven,
  onReplayDropHook,
  onResetDemo,
  onAfterAction,
}) => {
  const { t } = useI18n();
  const trigger = (fn: () => void) => {
    onAfterAction?.();
    fn();
  };

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={() => trigger(onSimulateCoffee)}
        className="flex items-center gap-2.5 rounded-[14px] border border-[#C8FF2E]/30 bg-[#C8FF2E]/[0.1] px-3 py-2 text-left transition-colors hover:bg-[#C8FF2E]/[0.17]"
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] bg-[#C8FF2E] text-[#090C06]">
          <Coffee className="h-3.5 w-3.5" />
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[11.5px] font-semibold text-[#F5F8F3]">
            {t.simCoffeeTitle}
          </span>
          <span className="block font-mono text-[9.5px] text-[#C8FF2E] tabular-nums">
            {t.simCoffeeSub}
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={() => trigger(onSimulateTaxi)}
        className="flex items-center gap-2.5 rounded-[14px] border border-white/[0.08] bg-white/[0.035] px-3 py-2 text-left transition-colors hover:border-white/[0.16] hover:bg-white/[0.07]"
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] bg-white/[0.09] text-[#F5F8F3]">
          <Car className="h-3.5 w-3.5" />
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[11.5px] font-semibold text-[#F5F8F3]">
            {t.simTaxiTitle}
          </span>
          <span className="block font-mono text-[9.5px] text-[#9EA79A] tabular-nums">
            {t.simTaxiSub}
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={() => trigger(onSimulateSevenEleven)}
        className="flex items-center gap-2.5 rounded-[14px] border border-white/[0.08] bg-white/[0.035] px-3 py-2 text-left transition-colors hover:border-white/[0.16] hover:bg-white/[0.07]"
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] bg-white/[0.09] text-[#F5F8F3]">
          <Store className="h-3.5 w-3.5" />
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[11.5px] font-semibold text-[#F5F8F3]">
            {t.simTokyoTitle}
          </span>
          <span className="block font-mono text-[9.5px] text-[#9EA79A] tabular-nums">
            {t.simTokyoSub}
          </span>
        </span>
      </button>

      <div className="mt-1 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => trigger(onReplayDropHook)}
          className="flex h-8 items-center justify-center gap-1.5 rounded-[12px] border border-white/[0.09] bg-[#171A15] px-2.5 text-[10.5px] font-semibold text-[#E6ECE2] transition-colors hover:border-[#C8FF2E]/35"
        >
          <Play className="h-3 w-3 shrink-0 fill-[#C8FF2E] text-[#C8FF2E]" />
          <span className="truncate">{t.replayHookBtn}</span>
        </button>

        <button
          type="button"
          onClick={() => trigger(onResetDemo)}
          className="flex h-8 items-center justify-center gap-1.5 rounded-[12px] border border-white/[0.08] bg-white/[0.03] px-2.5 text-[10.5px] font-semibold text-[#A5AEA1] transition-colors hover:border-white/20 hover:text-white"
        >
          <RotateCcw className="h-3 w-3 shrink-0" />
          <span className="truncate">{t.resetDemoBtn}</span>
        </button>
      </div>
    </div>
  );
};

interface QuickTriggerPopoverProps {
  onSimulateCoffee: () => void;
  onSimulateTaxi: () => void;
  onSimulateSevenEleven: () => void;
  onReplayDropHook: () => void;
  onResetDemo: () => void;
}

export const QuickTriggerPopover: React.FC<QuickTriggerPopoverProps> = ({
  onSimulateCoffee,
  onSimulateTaxi,
  onSimulateSevenEleven,
  onReplayDropHook,
  onResetDemo,
}) => {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="w-[268px] rounded-[22px] border border-white/[0.11] bg-[#121511]/95 p-3 shadow-[0_20px_54px_rgba(0,0,0,0.8)] backdrop-blur-xl"
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#8E978B]">
                {t.simSectionTitle}
              </span>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="flex h-6 w-6 items-center justify-center rounded-full text-[#8E978B] transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <QuickTriggerActions
              onSimulateCoffee={onSimulateCoffee}
              onSimulateTaxi={onSimulateTaxi}
              onSimulateSevenEleven={onSimulateSevenEleven}
              onReplayDropHook={onReplayDropHook}
              onResetDemo={onResetDemo}
              onAfterAction={() => setOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Discreet low-profile trigger icon button (collapsed by default) */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        aria-label={t.simSectionTitle}
        title={t.simSectionTitle}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
          open
            ? 'border-[#C8FF2E]/45 bg-[#191E16] text-[#C8FF2E] shadow-[0_10px_28px_rgba(0,0,0,0.75)]'
            : 'border-white/[0.1] bg-[#131612]/80 text-[#8B9387] shadow-[0_10px_24px_rgba(0,0,0,0.55)] hover:border-[#C8FF2E]/35 hover:text-[#C8FF2E]'
        }`}
      >
        {open ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
      </motion.button>
    </div>
  );
};
