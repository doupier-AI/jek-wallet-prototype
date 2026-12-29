import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Layers,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { JEK_CARDS } from '../data/initialState';
import type { DropHookPayload } from '../types';
import { useI18n } from '../i18n/I18nContext';
import {
  CardFaceView,
  DEFAULT_CARD_STACK_CONFIG,
  DEFAULT_DROP_HOOK_CONFIG,
  DEFAULT_METALLIC_GLARE_CONFIG,
  JEKashDropHook,
  MetallicCardSurface,
  StealthCollectorBack,
  StealthCollectorFront,
  WalletCardStack,
  type CardStackConfig,
  type DropHookConfig,
  type MetallicGlareConfig,
} from './motion';

type LabTab = 'glare' | 'stack' | 'drop';

export interface MotionLabViewProps {
  glareConfig: MetallicGlareConfig;
  stackConfig: CardStackConfig;
  dropHookConfig: DropHookConfig;
  onChangeGlareConfig: (next: MetallicGlareConfig) => void;
  onChangeStackConfig: (next: CardStackConfig) => void;
  onChangeDropHookConfig: (next: DropHookConfig) => void;
  onResetAllConfigs: () => void;
}

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
}

const SliderField: React.FC<SliderFieldProps> = ({
  label,
  value,
  min,
  max,
  step,
  unit = '',
  onChange,
}) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center justify-between text-[11.5px]">
      <span className="font-medium text-[#C8CFC4]">{label}</span>
      <span className="font-mono text-[11px] font-semibold text-[#C8FF2E] tabular-nums">
        {Number.isInteger(step) ? value : value.toFixed(step < 0.05 ? 3 : 2)}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="jek-slider"
    />
  </div>
);

export const MotionLabView: React.FC<MotionLabViewProps> = ({
  glareConfig,
  stackConfig,
  dropHookConfig,
  onChangeGlareConfig,
  onChangeStackConfig,
  onChangeDropHookConfig,
  onResetAllConfigs,
}) => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<LabTab>('glare');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const labTabs: { id: LabTab; num: string; label: string; file: string }[] = [
    {
      id: 'glare',
      num: '01',
      label: t.labTabs.glare,
      file: 'src/components/motion/MetallicCardSurface.tsx',
    },
    {
      id: 'stack',
      num: '02',
      label: t.labTabs.stack,
      file: 'src/components/motion/WalletCardStack.tsx',
    },
    {
      id: 'drop',
      num: '03',
      label: t.labTabs.drop,
      file: 'src/components/motion/JEKashDropHook.tsx',
    },
  ];

  // Tab 1 standalone state
  const [selectedFaceIdx, setSelectedFaceIdx] = useState(0);
  const [labApplePay, setLabApplePay] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);

  // Tab 2 standalone state
  const [stackIndex, setStackIndex] = useState(0);

  // Tab 3 standalone state
  const [labDropPayload, setLabDropPayload] = useState<DropHookPayload | null>(null);
  const [lastKind, setLastKind] = useState<'hkd' | 'jpy'>('hkd');
  const [autoLoop, setAutoLoop] = useState(false);
  const dropSeqRef = useRef(1);

  const fireLabDrop = (kind: 'hkd' | 'jpy') => {
    setLastKind(kind);
    const id = ++dropSeqRef.current;
    setLabDropPayload(
      kind === 'hkd'
        ? {
            id,
            displayAmount: 'HK$1.44',
            caption: 'JEKash added · Pacific Coffee',
            merchantKey: 'coffee',
            currency: 'HKD',
          }
        : {
            id,
            displayAmount: '¥30 JPY',
            caption: '≈ HK$1.54 · 7-Eleven Tokyo',
            merchantKey: 'seven-eleven',
            hkdEq: 'HK$1.54',
            currency: 'JPY',
          }
    );
  };

  // Auto-fire a crisp preview drop when opening Tab 3
  useEffect(() => {
    if (activeTab === 'drop') {
      const t = window.setTimeout(() => fireLabDrop('hkd'), 160);
      return () => window.clearTimeout(t);
    }
    setLabDropPayload(null);
    setAutoLoop(false);
  }, [activeTab]);

  // Optional auto-loop mode for hands-free slider tuning on Tab 3
  useEffect(() => {
    if (!autoLoop || activeTab !== 'drop') return;
    if (labDropPayload) return;
    const t = window.setTimeout(() => fireLabDrop(lastKind), 380);
    return () => window.clearTimeout(t);
  }, [autoLoop, activeTab, labDropPayload, lastKind]);

  const currentTabMeta = labTabs.find((tb) => tb.id === activeTab)!;

  const handleCopyConfig = async () => {
    const payloadObj =
      activeTab === 'glare'
        ? { DEFAULT_METALLIC_GLARE_CONFIG: glareConfig }
        : activeTab === 'stack'
          ? { DEFAULT_CARD_STACK_CONFIG: stackConfig }
          : { DEFAULT_DROP_HOOK_CONFIG: dropHookConfig };

    const text = JSON.stringify(payloadObj, null, 2);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKey(activeTab);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleResetActiveTab = () => {
    if (activeTab === 'glare') onChangeGlareConfig({ ...DEFAULT_METALLIC_GLARE_CONFIG });
    else if (activeTab === 'stack') onChangeStackConfig({ ...DEFAULT_CARD_STACK_CONFIG });
    else onChangeDropHookConfig({ ...DEFAULT_DROP_HOOK_CONFIG });
  };

  return (
    <div
      className="flex min-h-screen w-full flex-col items-center px-5 pt-16 pb-10 lg:px-10"
      style={{
        background:
          'radial-gradient(ellipse 68% 48% at 50% 24%, rgba(200, 255, 46, 0.045) 0%, rgba(10, 12, 9, 0) 68%), linear-gradient(180deg, #0C0E0A 0%, #070806 58%, #040504 100%)',
      }}
    >
      <div className="flex w-full max-w-[1040px] flex-col gap-6">
        {/* Top Lab Header & 3 Isolated Module Tabs */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C8FF2E]/30 bg-[#C8FF2E]/[0.1] px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#C8FF2E]">
              <Layers className="h-3 w-3" />
              {t.labBadge}
            </div>
            <h1 className="mt-2 font-display text-[24px] font-bold tracking-[-0.03em] text-[#F5F8F3]">
              {t.labTitle}
            </h1>
            <p className="mt-0.5 font-mono text-[11px] text-[#848C80]">
              {t.labSourceLabel} <span className="text-[#B6BDB2]">{currentTabMeta.file}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/[0.09] bg-[#121511] p-1.5">
            {labTabs.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative rounded-full px-3.5 py-2 text-[12px] font-semibold transition-colors ${
                    active ? 'text-[#090C06]' : 'text-[#A5AEA1] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="labTabPill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#C8FF2E]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span className="font-mono text-[10px] opacity-75">{tab.num}</span>
                    <span>· {tab.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Workbench: Left Isolated Mobile Stage | Right Live Tuning Controls */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          {/* LEFT: Isolated Dark-Stage Mobile Preview */}
          <div className="basalt-card relative flex min-h-[560px] flex-col items-center justify-center overflow-hidden rounded-[30px] p-6 sm:p-8">
            <div className="pointer-events-none absolute left-5 top-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A8277]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8FF2E]" />
              <span>{t.labStageTag}</span>
            </div>

            {/* TAB 1 STAGE: Standalone MetallicCardSurface */}
            {activeTab === 'glare' && (
              <div className="flex w-full max-w-[361px] flex-col items-center gap-5">
                <div className="h-[192px] w-full">
                  <MetallicCardSurface
                    interactive
                    glarePulseKey={pulseKey}
                    config={glareConfig}
                  >
                    {(parallax) => (
                      <CardFaceView
                        card={JEK_CARDS[selectedFaceIdx]}
                        applePayDefault={labApplePay}
                        parallax={parallax}
                      />
                    )}
                  </MetallicCardSurface>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  {JEK_CARDS.map((card, idx) => {
                    const selected = idx === selectedFaceIdx;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => {
                          setSelectedFaceIdx(idx);
                          setPulseKey((k) => k + 1);
                        }}
                        className={`rounded-full px-3 py-1.5 font-mono text-[10.5px] font-semibold transition-colors ${
                          selected
                            ? 'bg-[#C8FF2E] text-[#090C06]'
                            : 'border border-white/[0.1] bg-white/[0.04] text-[#B6BDB2] hover:text-white'
                        }`}
                      >
                        {card.kind === 'smart'
                          ? `${card.name} ${card.tier}`
                          : card.maskedPan}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setPulseKey((k) => k + 1)}
                    className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#C8FF2E] px-4 font-display text-[12px] font-extrabold text-[#090C06] shadow-[0_4px_16px_rgba(200,255,46,0.25)]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {t.labTriggerGlare}
                  </motion.button>

                  {selectedFaceIdx === 0 && (
                    <button
                      type="button"
                      onClick={() => setLabApplePay((p) => !p)}
                      className={`h-9 whitespace-nowrap rounded-full border px-3.5 font-mono text-[10.5px] font-medium transition-colors ${
                        labApplePay
                          ? 'border-[#C8FF2E]/40 bg-[#C8FF2E]/15 text-[#C8FF2E]'
                          : 'border-white/[0.1] bg-white/[0.04] text-[#A5AEA1]'
                      }`}
                    >
                      {labApplePay ? t.labApplePayDefault : t.labApplePayStandard}
                    </button>
                  )}
                </div>

                <p className="text-center font-mono text-[10px] text-[#7A8277]">{t.labGlareHint}</p>
              </div>
            )}

            {/* TAB 2 STAGE: Standalone WalletCardStack */}
            {activeTab === 'stack' && (
              <div className="flex w-full max-w-[361px] flex-col items-center gap-6">
                <WalletCardStack
                  className="w-full"
                  cards={JEK_CARDS}
                  activeIndex={stackIndex}
                  applePayDefault={labApplePay}
                  onSelectIndex={setStackIndex}
                  onCycleNext={() => setStackIndex((i) => (i + 1) % JEK_CARDS.length)}
                  stackConfig={stackConfig}
                  glareConfig={glareConfig}
                />

                <div className="flex items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setStackIndex((i) => (i + 1) % JEK_CARDS.length)}
                    className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#C8FF2E] px-4 font-display text-[12px] font-extrabold text-[#090C06] shadow-[0_4px_16px_rgba(200,255,46,0.25)]"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    {t.switchCard}
                  </motion.button>
                </div>

                <p className="text-center font-mono text-[10px] text-[#7A8277]">{t.labStackHint}</p>
              </div>
            )}

            {/* TAB 3 STAGE: Standalone JEKash <1s Drop Hook inside Mobile Frame */}
            {activeTab === 'drop' && (
              <div className="flex flex-col items-center gap-4">
                <div
                  className="relative h-[520px] w-[340px] overflow-hidden rounded-[36px] border border-white/[0.12] bg-[#080A07] shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
                  style={{
                    background:
                      'radial-gradient(ellipse 95% 36% at 22% 4%, rgba(200, 255, 46, 0.065) 0%, rgba(8, 10, 7, 0) 70%), #080A07',
                  }}
                >
                  {/* Subtle underlying wallet silhouette so Scrim Opacity slider is immediately legible */}
                  <div className="pointer-events-none flex h-full flex-col gap-3 p-4 opacity-70">
                    <div className="text-[16px] font-bold text-[#F5F8F3]">{t.headerWallet}</div>
                    <div className="h-[138px] rounded-[20px] border border-white/[0.1] bg-[#1C1D20] p-4">
                      <div className="font-display text-[17px] font-semibold text-white">JEK</div>
                    </div>
                    <div className="rounded-[22px] border border-white/[0.08] bg-[#141713] p-4">
                      <div className="text-[11px] text-[#9EA79A]">{t.unifiedJEKash}</div>
                      <div className="mt-1 font-display text-[26px] font-bold text-white tabular-nums">
                        HK$60.48
                      </div>
                    </div>
                    <div className="flex-1 rounded-[22px] border border-white/[0.07] bg-[#111310] p-4">
                      <div className="flex items-center justify-between text-[11px] text-[#DCE2D8]">
                        <span>
                          {t.merchants.coffee.name} · {t.merchants.coffee.location}
                        </span>
                        <span className="rounded-full bg-[#C8FF2E] px-2.5 py-0.5 text-[9.5px] font-extrabold text-[#090C06]">
                          {t.offsetCta('HK$48')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Idle Preview of Stealth Collector Box between replays */}
                  {!labDropPayload && (
                    <div
                      onClick={() => fireLabDrop(lastKind)}
                      className="absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-center bg-[#040504]/85 backdrop-blur-[6px]"
                    >
                      <div
                        className="relative flex flex-col items-center"
                        style={{ width: 280, height: 190 }}
                      >
                        <div className="pointer-events-none absolute left-0 top-[52px] z-[10]">
                          <StealthCollectorBack
                            boxRimOpacity={dropHookConfig.boxRimOpacity}
                            glowIntensity={dropHookConfig.glowIntensity * 0.4}
                          />
                        </div>
                        <div className="pointer-events-none absolute left-0 top-[70px] z-[20]">
                          <StealthCollectorFront
                            boxRimOpacity={dropHookConfig.boxRimOpacity}
                            glowIntensity={dropHookConfig.glowIntensity * 0.4}
                          />
                        </div>
                      </div>
                      <span className="rounded-full border border-[#C8FF2E]/35 bg-[#C8FF2E]/[0.12] px-3.5 py-1.5 font-mono text-[10.5px] font-semibold text-[#C8FF2E]">
                        {t.labDropIdleHint}
                      </span>
                    </div>
                  )}

                  {/* Active Standalone JEKashDropHook */}
                  <JEKashDropHook
                    payload={labDropPayload}
                    config={dropHookConfig}
                    onComplete={() => setLabDropPayload(null)}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => fireLabDrop('hkd')}
                    className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#C8FF2E] px-4 font-display text-[12px] font-extrabold text-[#090C06] shadow-[0_4px_16px_rgba(200,255,46,0.25)]"
                  >
                    <Play className="h-3.5 w-3.5 fill-[#090C06]" />
                    {t.labReplayHkd}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => fireLabDrop('jpy')}
                    className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.12] bg-white/[0.06] px-4 font-display text-[12px] font-bold text-[#F5F8F3] hover:border-[#C8FF2E]/35"
                  >
                    <Play className="h-3.5 w-3.5 text-[#C8FF2E]" />
                    {t.labReplayJpy}
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => setAutoLoop((v) => !v)}
                    className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 font-mono text-[10.5px] font-semibold transition-colors ${
                      autoLoop
                        ? 'border-[#C8FF2E]/45 bg-[#C8FF2E]/15 text-[#C8FF2E]'
                        : 'border-white/[0.1] bg-white/[0.04] text-[#A5AEA1]'
                    }`}
                  >
                    <Repeat className="h-3 w-3" />
                    {t.labAutoLoop(autoLoop)}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Live Parameter Sliders + Copy JSON + Sync Status */}
          <div className="basalt-card flex flex-col gap-4 rounded-[28px] p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#C8FF2E]">
                  {t.labTuningEyebrow}
                </span>
                <h2 className="mt-0.5 font-display text-[17px] font-bold text-[#F5F8F3]">
                  {currentTabMeta.label}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleResetActiveTab}
                title={t.labResetSingle}
                className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 font-mono text-[10px] text-[#A5AEA1] hover:border-white/20 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                {t.labResetSingle}
              </button>
            </div>

            <div className="flex flex-col gap-3.5 rounded-[20px] border border-white/[0.075] bg-[#0B0D0A] p-4">
              {activeTab === 'glare' && (
                <>
                  <SliderField
                    label={t.labSliders.maxTilt}
                    value={glareConfig.maxTiltDeg}
                    min={2}
                    max={22}
                    step={0.5}
                    unit="°"
                    onChange={(maxTiltDeg) => onChangeGlareConfig({ ...glareConfig, maxTiltDeg })}
                  />
                  <SliderField
                    label={t.labSliders.parallaxDepth}
                    value={glareConfig.parallaxDepthPx}
                    min={0}
                    max={14}
                    step={0.5}
                    unit="px"
                    onChange={(parallaxDepthPx) =>
                      onChangeGlareConfig({ ...glareConfig, parallaxDepthPx })
                    }
                  />
                  <SliderField
                    label={t.labSliders.glareOpacity}
                    value={glareConfig.glareOpacity}
                    min={0.1}
                    max={1.4}
                    step={0.05}
                    onChange={(glareOpacity) =>
                      onChangeGlareConfig({ ...glareConfig, glareOpacity })
                    }
                  />
                  <SliderField
                    label={t.labSliders.glareAngle}
                    value={glareConfig.glareAngleDeg}
                    min={75}
                    max={155}
                    step={1}
                    unit="°"
                    onChange={(glareAngleDeg) =>
                      onChangeGlareConfig({ ...glareConfig, glareAngleDeg })
                    }
                  />
                  <SliderField
                    label={t.labSliders.glareVelocity}
                    value={glareConfig.glareVelocityMult}
                    min={0.4}
                    max={2.0}
                    step={0.1}
                    unit="×"
                    onChange={(glareVelocityMult) =>
                      onChangeGlareConfig({ ...glareConfig, glareVelocityMult })
                    }
                  />
                  <SliderField
                    label={t.labSliders.springStiffness}
                    value={glareConfig.springStiffness}
                    min={100}
                    max={520}
                    step={10}
                    onChange={(springStiffness) =>
                      onChangeGlareConfig({ ...glareConfig, springStiffness })
                    }
                  />
                  <SliderField
                    label={t.labSliders.springDamping}
                    value={glareConfig.springDamping}
                    min={10}
                    max={48}
                    step={1}
                    onChange={(springDamping) =>
                      onChangeGlareConfig({ ...glareConfig, springDamping })
                    }
                  />
                </>
              )}

              {activeTab === 'stack' && (
                <>
                  <SliderField
                    label={t.labSliders.peekOffsetY}
                    value={stackConfig.peekOffsetY}
                    min={6}
                    max={24}
                    step={1}
                    unit="px"
                    onChange={(peekOffsetY) => onChangeStackConfig({ ...stackConfig, peekOffsetY })}
                  />
                  <SliderField
                    label={t.labSliders.scaleStep}
                    value={stackConfig.peekScaleStep}
                    min={0.02}
                    max={0.12}
                    step={0.005}
                    onChange={(peekScaleStep) =>
                      onChangeStackConfig({ ...stackConfig, peekScaleStep })
                    }
                  />
                  <SliderField
                    label={t.labSliders.springStiffness}
                    value={stackConfig.switchStiffness}
                    min={100}
                    max={440}
                    step={10}
                    onChange={(switchStiffness) =>
                      onChangeStackConfig({ ...stackConfig, switchStiffness })
                    }
                  />
                  <SliderField
                    label={t.labSliders.springDamping}
                    value={stackConfig.switchDamping}
                    min={12}
                    max={42}
                    step={1}
                    onChange={(switchDamping) =>
                      onChangeStackConfig({ ...stackConfig, switchDamping })
                    }
                  />
                  <SliderField
                    label={t.labSliders.exitLiftY}
                    value={stackConfig.exitLiftY}
                    min={-28}
                    max={0}
                    step={1}
                    unit="px"
                    onChange={(exitLiftY) => onChangeStackConfig({ ...stackConfig, exitLiftY })}
                  />
                  <SliderField
                    label={t.labSliders.swipeThreshold}
                    value={stackConfig.swipeThresholdPx}
                    min={20}
                    max={110}
                    step={4}
                    unit="px"
                    onChange={(swipeThresholdPx) =>
                      onChangeStackConfig({ ...stackConfig, swipeThresholdPx })
                    }
                  />
                </>
              )}

              {activeTab === 'drop' && (
                <>
                  <SliderField
                    label={t.labSliders.dropDistance}
                    value={dropHookConfig.dropDistancePx}
                    min={44}
                    max={120}
                    step={2}
                    unit="px"
                    onChange={(dropDistancePx) =>
                      onChangeDropHookConfig({ ...dropHookConfig, dropDistancePx })
                    }
                  />
                  <SliderField
                    label={t.labSliders.startRotate}
                    value={dropHookConfig.startRotateDeg}
                    min={-30}
                    max={30}
                    step={1}
                    unit="°"
                    onChange={(startRotateDeg) =>
                      onChangeDropHookConfig({ ...dropHookConfig, startRotateDeg })
                    }
                  />
                  <SliderField
                    label={t.labSliders.midRotate}
                    value={dropHookConfig.midRotateDeg}
                    min={-15}
                    max={15}
                    step={0.5}
                    unit="°"
                    onChange={(midRotateDeg) =>
                      onChangeDropHookConfig({ ...dropHookConfig, midRotateDeg })
                    }
                  />
                  <SliderField
                    label={t.labSliders.dropDuration}
                    value={dropHookConfig.dropDurationMs}
                    min={320}
                    max={820}
                    step={20}
                    unit="ms"
                    onChange={(dropDurationMs) =>
                      onChangeDropHookConfig({
                        ...dropHookConfig,
                        dropDurationMs,
                        bloomDelayMs: Math.round(dropDurationMs * 0.88),
                      })
                    }
                  />
                  <SliderField
                    label={t.labSliders.totalDuration}
                    value={dropHookConfig.totalDurationMs}
                    min={650}
                    max={980}
                    step={10}
                    unit="ms"
                    onChange={(totalDurationMs) =>
                      onChangeDropHookConfig({ ...dropHookConfig, totalDurationMs })
                    }
                  />
                  <SliderField
                    label={t.labSliders.boxContour}
                    value={dropHookConfig.boxRimOpacity}
                    min={0.2}
                    max={2.0}
                    step={0.05}
                    unit="×"
                    onChange={(boxRimOpacity) =>
                      onChangeDropHookConfig({ ...dropHookConfig, boxRimOpacity })
                    }
                  />
                  <SliderField
                    label={t.labSliders.glowIntensity}
                    value={dropHookConfig.glowIntensity}
                    min={0.2}
                    max={2.0}
                    step={0.05}
                    unit="×"
                    onChange={(glowIntensity) =>
                      onChangeDropHookConfig({ ...dropHookConfig, glowIntensity })
                    }
                  />
                  <SliderField
                    label={t.labSliders.scrimOpacity}
                    value={dropHookConfig.scrimOpacity}
                    min={0.55}
                    max={0.98}
                    step={0.01}
                    onChange={(scrimOpacity) =>
                      onChangeDropHookConfig({ ...dropHookConfig, scrimOpacity })
                    }
                  />
                  <SliderField
                    label={t.labSliders.boxRecoil}
                    value={dropHookConfig.recoilPx}
                    min={0}
                    max={8}
                    step={0.4}
                    unit="px"
                    onChange={(recoilPx) => onChangeDropHookConfig({ ...dropHookConfig, recoilPx })}
                  />
                </>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleCopyConfig}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] font-display text-[12.5px] font-extrabold text-[#090C06] shadow-[0_4px_16px_rgba(200,255,46,0.22)] hover:bg-[#D2FF54]"
              >
                {copiedKey === activeTab ? (
                  <>
                    <Check className="h-4 w-4 stroke-[3]" />
                    <span>{t.labCopiedJson}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t.labCopyJson}</span>
                  </>
                )}
              </motion.button>

              <button
                type="button"
                onClick={onResetAllConfigs}
                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-white/[0.09] bg-white/[0.03] font-mono text-[10.5px] text-[#9EA79A] hover:border-white/20 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                {t.labResetAll}
              </button>
            </div>

            <div className="rounded-[14px] border border-[#C8FF2E]/20 bg-[#C8FF2E]/[0.05] px-3 py-2.5 text-[11px] leading-relaxed text-[#B6BDB2]">
              <strong className="text-[#C8FF2E]">{t.labLiveSyncLead}</strong> {t.labLiveSyncBody}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
