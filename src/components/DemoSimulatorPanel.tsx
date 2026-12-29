import React from 'react';
import { motion } from 'framer-motion';
import {
  Car,
  Check,
  ChevronRight,
  Coffee,
  FlaskConical,
  PanelRightClose,
  Play,
  RotateCcw,
  Store,
  X,
} from 'lucide-react';
import type {
  AutoOffsetThreshold,
  CurrencyPockets,
  FundingSourceId,
  GoldenPathProgress,
} from '../types';
import { useI18n } from '../i18n/I18nContext';
import { formatHkd, jpyToHkd, usdToHkd } from '../utils/currency';

interface DemoSimulatorPanelProps {
  pockets: CurrencyPockets;
  spendableHkd: number;
  primaryFundingId: FundingSourceId;
  autoOffsetEnabled: boolean;
  autoOffsetThreshold: AutoOffsetThreshold;
  applyNextSpendArmed: boolean;
  monthlySavedHkd: number;
  progress: GoldenPathProgress;
  onSimulateCoffee: () => void;
  onSimulateTaxi: () => void;
  onSimulateSevenEleven: () => void;
  onReplayDropHook: () => void;
  onResetDemo: () => void;
  onOpenLab?: () => void;
  onCollapse?: () => void;
  onCloseDrawer?: () => void;
  variant: 'desktop' | 'drawer';
}

export const DemoSimulatorPanel: React.FC<DemoSimulatorPanelProps> = ({
  pockets,
  spendableHkd,
  primaryFundingId,
  autoOffsetEnabled,
  autoOffsetThreshold,
  applyNextSpendArmed,
  monthlySavedHkd,
  progress,
  onSimulateCoffee,
  onSimulateTaxi,
  onSimulateSevenEleven,
  onReplayDropHook,
  onResetDemo,
  onOpenLab,
  onCollapse,
  onCloseDrawer,
  variant,
}) => {
  const { lang, setLang, t } = useI18n();
  const steps = [
    { id: 1, label: t.goldenSteps[0], done: progress.inspectedPool },
    { id: 2, label: t.goldenSteps[1], done: progress.simulatedCoffee },
    { id: 3, label: t.goldenSteps[2], done: progress.armedCheckoutOffset },
    { id: 4, label: t.goldenSteps[3], done: progress.triggeredCheckoutSplit },
    { id: 5, label: t.goldenSteps[4], done: progress.enabledApplePayOrBonus },
  ];

  const completedCount = steps.filter((s) => s.done).length;
  const nextStepIndex = steps.findIndex((s) => !s.done);

  return (
    <div
      className={`flex flex-col ${
        variant === 'desktop'
          ? 'w-[372px] max-h-[calc(100vh-36px)] overflow-y-auto screen-scroll rounded-[28px] border border-white/[0.09] bg-gradient-to-b from-[#151814] to-[#0D0F0C] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.75)]'
          : 'w-full max-h-[82vh] overflow-y-auto screen-scroll rounded-t-[30px] border-t border-white/[0.12] bg-gradient-to-b from-[#171A16] to-[#0D0F0C] px-5 pt-3 pb-7'
      }`}
    >
      {variant === 'drawer' && (
        <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-white/20" />
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C8FF2E]/30 bg-[#C8FF2E]/[0.1] px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#C8FF2E]">
            {t.simBadge}
          </div>
          <h2 className="mt-1.5 font-display text-[18px] font-bold tracking-[-0.025em] text-[#F5F8F3]">
            {t.simTitle}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          {variant === 'drawer' && (
            <div className="flex items-center rounded-full border border-white/[0.1] bg-[#0B0D0A] p-0.5">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-full px-2 py-1 font-mono text-[9.5px] font-semibold ${
                  lang === 'en' ? 'bg-[#C8FF2E] text-[#090C06]' : 'text-[#8B9387]'
                }`}
              >
                {t.langEn}
              </button>
              <button
                type="button"
                onClick={() => setLang('zh-HK')}
                className={`rounded-full px-2 py-1 font-mono text-[9.5px] font-semibold ${
                  lang === 'zh-HK' ? 'bg-[#C8FF2E] text-[#090C06]' : 'text-[#8B9387]'
                }`}
              >
                {t.langZh}
              </button>
            </div>
          )}

          {variant === 'desktop' && onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              title="Collapse simulator panel"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.09] bg-white/[0.04] text-[#9EA79A] transition-colors hover:border-white/20 hover:text-white"
            >
              <PanelRightClose className="h-4 w-4" />
            </button>
          )}

          {variant === 'drawer' && onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close demo simulator"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.09] bg-white/[0.04] text-[#9EA79A] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Guided 5-Step Golden Path Checklist */}
      <div className="mt-4 rounded-[20px] border border-white/[0.075] bg-[#0B0D0A] p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#8B9387]">
            {t.goldenPathTitle}
          </span>
          <span className="font-mono text-[10px] font-semibold text-[#C8FF2E] tabular-nums">
            {completedCount} / {steps.length}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {steps.map((step, idx) => {
            const isNext = idx === nextStepIndex;
            return (
              <div
                key={step.id}
                className={`flex items-center gap-2.5 rounded-[12px] px-2.5 py-1.5 text-[11.5px] transition-colors ${
                  step.done
                    ? 'text-[#8B9387]'
                    : isNext
                      ? 'bg-[#C8FF2E]/[0.08] text-[#F5F8F3] border border-[#C8FF2E]/20'
                      : 'text-[#A5AEA1]'
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-bold ${
                    step.done
                      ? 'bg-[#C8FF2E] text-[#090C06]'
                      : isNext
                        ? 'border border-[#C8FF2E] text-[#C8FF2E]'
                        : 'border border-white/20 text-[#7A8277]'
                  }`}
                >
                  {step.done ? <Check className="h-2.5 w-2.5 stroke-[3]" /> : step.id}
                </span>
                <span className={step.done ? 'line-through opacity-75' : 'font-medium'}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Simulator Action Buttons */}
      <div className="mt-3.5 flex flex-col gap-2">
        <span className="px-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#848C80]">
          {t.simSectionTitle}
        </span>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            onSimulateCoffee();
            onCloseDrawer?.();
          }}
          className="group flex items-center justify-between gap-2 rounded-[16px] border border-[#C8FF2E]/35 bg-[#C8FF2E]/[0.11] px-3.5 py-2.5 text-left transition-colors hover:bg-[#C8FF2E]/[0.18]"
        >
          <span className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] bg-[#C8FF2E] text-[#090C06]">
              <Coffee className="h-3.5 w-3.5" />
            </span>
            <span>
              <span className="block text-[12px] font-semibold text-[#F5F8F3]">
                {t.simCoffeeTitle}
              </span>
              <span className="block font-mono text-[10px] text-[#C8FF2E] tabular-nums">
                {t.simCoffeeSub}
              </span>
            </span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#C8FF2E] transition-transform group-hover:translate-x-0.5" />
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            onSimulateTaxi();
            onCloseDrawer?.();
          }}
          className="group flex items-center justify-between gap-2 rounded-[16px] border border-white/[0.1] bg-white/[0.04] px-3.5 py-2.5 text-left transition-colors hover:border-white/[0.18] hover:bg-white/[0.07]"
        >
          <span className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] bg-white/[0.09] text-[#F5F8F3]">
              <Car className="h-3.5 w-3.5" />
            </span>
            <span>
              <span className="block text-[12px] font-semibold text-[#F5F8F3]">
                {t.simTaxiTitle}
              </span>
              <span className="block font-mono text-[10px] text-[#9EA79A] tabular-nums">
                {t.simTaxiSub}
              </span>
            </span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9387] transition-transform group-hover:translate-x-0.5" />
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            onSimulateSevenEleven();
            onCloseDrawer?.();
          }}
          className="group flex items-center justify-between gap-2 rounded-[16px] border border-white/[0.1] bg-white/[0.04] px-3.5 py-2.5 text-left transition-colors hover:border-white/[0.18] hover:bg-white/[0.07]"
        >
          <span className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] bg-white/[0.09] text-[#F5F8F3]">
              <Store className="h-3.5 w-3.5" />
            </span>
            <span>
              <span className="block text-[12px] font-semibold text-[#F5F8F3]">
                {t.simTokyoTitle}
              </span>
              <span className="block font-mono text-[10px] text-[#9EA79A] tabular-nums">
                {t.simTokyoSub}
              </span>
            </span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9387] transition-transform group-hover:translate-x-0.5" />
        </motion.button>

        <div className="mt-1 grid grid-cols-2 gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              onReplayDropHook();
              onCloseDrawer?.();
            }}
            className="flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-[14px] border border-white/[0.1] bg-[#171A15] px-3 text-[11px] font-semibold text-[#E6ECE2] hover:border-[#C8FF2E]/35"
          >
            <Play className="h-3 w-3 shrink-0 fill-[#C8FF2E] text-[#C8FF2E]" />
            <span>{t.replayHookBtn}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={onResetDemo}
            className="flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-[14px] border border-white/[0.09] bg-white/[0.03] px-3 text-[11px] font-semibold text-[#A5AEA1] hover:border-white/20 hover:text-white"
          >
            <RotateCcw className="h-3 w-3 shrink-0" />
            <span>{t.resetDemoBtn}</span>
          </motion.button>
        </div>

        {variant === 'drawer' && onOpenLab && (
          <button
            type="button"
            onClick={() => {
              onCloseDrawer?.();
              onOpenLab();
            }}
            className="flex h-9 items-center justify-center gap-1.5 rounded-[14px] border border-[#C8FF2E]/25 bg-[#C8FF2E]/[0.08] font-mono text-[11px] font-semibold text-[#C8FF2E]"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>{t.openLabMobileBtn}</span>
          </button>
        )}
      </div>

      {/* Live State Telemetry Readout */}
      <div className="mt-4 rounded-[20px] border border-white/[0.075] bg-[#0B0D0A] p-3.5 font-mono">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#848C80]">
            {t.telemetryTitle}
          </span>
          <span className="text-[10px] font-semibold text-[#C8FF2E] tabular-nums">
            {t.telemetryPool(formatHkd(spendableHkd))}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-[10px] tabular-nums">
          <div className="rounded-[10px] border border-white/[0.06] bg-white/[0.025] p-2">
            <div className="text-[8.5px] text-[#7A8277]">HKD</div>
            <div className="mt-0.5 font-semibold text-[#F2F5F0]">{formatHkd(pockets.HKD)}</div>
          </div>
          <div className="rounded-[10px] border border-white/[0.06] bg-white/[0.025] p-2">
            <div className="text-[8.5px] text-[#7A8277]">JPY</div>
            <div className="mt-0.5 font-semibold text-[#F2F5F0]">¥{pockets.JPY}</div>
            <div className="text-[8.5px] text-[#7A8277]">{formatHkd(jpyToHkd(pockets.JPY))}</div>
          </div>
          <div className="rounded-[10px] border border-white/[0.06] bg-white/[0.025] p-2">
            <div className="text-[8.5px] text-[#7A8277]">USD</div>
            <div className="mt-0.5 font-semibold text-[#F2F5F0]">US${pockets.USD.toFixed(2)}</div>
            <div className="text-[8.5px] text-[#7A8277]">{formatHkd(usdToHkd(pockets.USD))}</div>
          </div>
        </div>

        <div className="mt-2.5 flex flex-col gap-1 border-t border-white/[0.06] pt-2 text-[10px] tabular-nums">
          <div className="flex items-center justify-between">
            <span className="text-[#848C80]">
              {t.telemetryAutoOffset}{' '}
              <strong
                className={
                  autoOffsetEnabled || applyNextSpendArmed ? 'text-[#C8FF2E]' : 'text-[#C4CBC0]'
                }
              >
                {autoOffsetEnabled
                  ? autoOffsetThreshold === 0
                    ? `${t.onWord} (${t.thresholdAll})`
                    : `${t.onWord} (${
                        autoOffsetThreshold === 10 ? t.thresholdTen : t.thresholdFifty
                      })`
                  : applyNextSpendArmed
                    ? t.applyNextSpendArmedBtn
                    : t.offWord}
              </strong>
            </span>
            <span className="text-[#848C80]">
              {t.telemetrySaved}{' '}
              <strong className="text-[#F5F8F3]">{formatHkd(monthlySavedHkd)}</strong>
            </span>
          </div>
          <div className="flex items-center justify-between text-[9.5px] text-[#7D857A]">
            <span>{t.telemetryFunding}</span>
            <strong className="text-[#DCE2D8]">{t.fundingFullLabels[primaryFundingId]}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
