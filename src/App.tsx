import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, FlaskConical, PanelRightOpen, SlidersHorizontal, Smartphone, Zap } from 'lucide-react';
import type {
  AutoOffsetThreshold,
  AutoSaveToast,
  CheckoutReceipt,
  CurrencyPockets,
  DropHookPayload,
  FundingSourceId,
  GoldenPathProgress,
  TabKey,
  Transaction,
} from './types';
import {
  INITIAL_MONTHLY_SAVED_HKD,
  INITIAL_OFFSET_COUNT,
  INITIAL_POCKETS,
  INITIAL_TRANSACTIONS,
  JEK_CARDS,
  SIMULATED_SPENDS,
} from './data/initialState';
import {
  MIN_OFFSET_HKD,
  computeSpendableHkd,
  formatBreakdownSummary,
  formatHkd,
  planCrossCurrencyDraw,
  round2,
} from './utils/currency';
import { IPhoneFrame } from './components/IPhoneFrame';
import { CardCredentialsStrip } from './components/CardCredentialsStrip';
import { FundingCardSummaryCard } from './components/FundingCardSummaryCard';
import { UnifiedJEKashCard } from './components/UnifiedJEKashCard';
import { ActivityCard } from './components/ActivityCard';
import { FloatingNavBar } from './components/FloatingNavBar';
import { PoolBreakdownSheet } from './components/PoolBreakdownSheet';
import { NextSpendActivationSheet } from './components/NextSpendActivationSheet';
import { CheckoutSavingsSheet } from './components/CheckoutSavingsSheet';
import { RideScreen } from './components/RideScreen';
import { MeScreen } from './components/MeScreen';
import { DemoSimulatorPanel } from './components/DemoSimulatorPanel';
import { QuickTriggerActions, QuickTriggerPopover } from './components/QuickTriggerPopover';
import { MotionLabView } from './components/MotionLabView';
import { I18nProvider } from './i18n/I18nContext';
import { TRANSLATIONS, getInitialLang, type Lang } from './i18n/translations';
import {
  DEFAULT_CARD_STACK_CONFIG,
  DEFAULT_DROP_HOOK_CONFIG,
  DEFAULT_METALLIC_GLARE_CONFIG,
  JEKashDropHook,
  WalletCardStack,
  type CardStackConfig,
  type DropHookConfig,
  type MetallicGlareConfig,
} from './components/motion';

type ViewMode = 'app' | 'lab';

function getInitialViewMode(): ViewMode {
  if (typeof window === 'undefined') return 'app';
  const params = new URLSearchParams(window.location.search);
  return params.get('mode') === 'lab' ? 'lab' : 'app';
}

function getInitialDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('demo') === '1';
}

const INITIAL_PROGRESS: GoldenPathProgress = {
  inspectedPool: false,
  simulatedCoffee: false,
  armedCheckoutOffset: false,
  triggeredCheckoutSplit: false,
  enabledApplePayOrBonus: false,
};

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>(getInitialViewMode);
  const [demoMode] = useState<boolean>(getInitialDemoMode);
  const [lang, setLangState] = useState<Lang>(getInitialLang);
  const t = TRANSLATIONS[lang];
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 960 : true
  );
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [mobileDemoOpen, setMobileDemoOpen] = useState(false);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (next === 'zh-HK') url.searchParams.set('lang', 'zh-HK');
      else url.searchParams.delete('lang');
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  // Live Motion Configs shared across Full App & Component Lab
  const [glareConfig, setGlareConfig] = useState<MetallicGlareConfig>(() => ({
    ...DEFAULT_METALLIC_GLARE_CONFIG,
  }));
  const [stackConfig, setStackConfig] = useState<CardStackConfig>(() => ({
    ...DEFAULT_CARD_STACK_CONFIG,
  }));
  const [dropHookConfig, setDropHookConfig] = useState<DropHookConfig>(() => ({
    ...DEFAULT_DROP_HOOK_CONFIG,
  }));

  const switchViewMode = useCallback((next: ViewMode) => {
    setViewMode(next);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (next === 'lab') url.searchParams.set('mode', 'lab');
      else url.searchParams.delete('mode');
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const handleResetMotionConfigs = useCallback(() => {
    setGlareConfig({ ...DEFAULT_METALLIC_GLARE_CONFIG });
    setStackConfig({ ...DEFAULT_CARD_STACK_CONFIG });
    setDropHookConfig({ ...DEFAULT_DROP_HOOK_CONFIG });
  }, []);

  // Core Wallet Domain State
  const [activeTab, setActiveTab] = useState<TabKey>('wallet');
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [primaryFundingId, setPrimaryFundingId] = useState<FundingSourceId>('hsbc-visa');
  const [revealCredentials, setRevealCredentials] = useState<boolean>(false);
  const [pockets, setPockets] = useState<CurrencyPockets>(() => ({ ...INITIAL_POCKETS }));
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    INITIAL_TRANSACTIONS.map((tx) => ({ ...tx }))
  );
  const [autoOffsetEnabled, setAutoOffsetEnabled] = useState(false);
  const [autoOffsetThreshold, setAutoOffsetThreshold] = useState<AutoOffsetThreshold>(10);
  const [applyNextSpendArmed, setApplyNextSpendArmed] = useState(false);
  const [hasCoffeePrompt, setHasCoffeePrompt] = useState(false);
  const [applePayDefault, setApplePayDefault] = useState(false);
  const [monthlySavedHkd, setMonthlySavedHkd] = useState(INITIAL_MONTHLY_SAVED_HKD);
  const [offsetCount, setOffsetCount] = useState(INITIAL_OFFSET_COUNT);

  // Overlays & Sheets
  const [poolSheetOpen, setPoolSheetOpen] = useState(false);
  const [activationSheetOpen, setActivationSheetOpen] = useState(false);
  const [checkoutReceipt, setCheckoutReceipt] = useState<CheckoutReceipt | null>(null);
  const [dropHook, setDropHook] = useState<DropHookPayload | null>(null);
  const [lastDropHook, setLastDropHook] = useState<DropHookPayload>({
    id: 0,
    displayAmount: 'HK$1.44',
    caption: 'JEKash added · Pacific Coffee',
    merchantKey: 'coffee',
    currency: 'HKD',
  });
  const [autoToast, setAutoToast] = useState<AutoSaveToast | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  // Post-Drop-Hook queued UI (Peak-End Savings Receipt OR Activation Prompt)
  const pendingReceiptRef = useRef<CheckoutReceipt | null>(null);
  const pendingOpenActivationRef = useRef<boolean>(false);
  const pendingToastRef = useRef<AutoSaveToast | null>(null);
  const seqRef = useRef(1);
  const [progress, setProgress] = useState<GoldenPathProgress>(INITIAL_PROGRESS);

  // Track responsive breakpoint (< 960px native mobile vs >= 960px presentation desktop)
  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 960);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Auto-dismiss transient toasts cleanly
  useEffect(() => {
    if (!autoToast) return;
    const t = window.setTimeout(() => setAutoToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [autoToast]);

  useEffect(() => {
    if (!infoNotice) return;
    const t = window.setTimeout(() => setInfoNotice(null), 2800);
    return () => window.clearTimeout(t);
  }, [infoNotice]);

  const spendableHkd = useMemo(() => computeSpendableHkd(pockets), [pockets]);

  const handleOpenPoolSheet = useCallback(() => {
    setPoolSheetOpen(true);
    setProgress((p) => ({ ...p, inspectedPool: true }));
  }, []);

  const handleSelectCardIndex = useCallback((idx: number) => {
    setActiveCardIndex(idx);
    setRevealCredentials(false);
  }, []);

  const handleCycleCard = useCallback(() => {
    setActiveCardIndex((prev) => (prev + 1) % JEK_CARDS.length);
    setRevealCredentials(false);
  }, []);

  const handleDropHookComplete = useCallback(() => {
    setDropHook(null);
    if (pendingReceiptRef.current) {
      const receipt = pendingReceiptRef.current;
      pendingReceiptRef.current = null;
      setCheckoutReceipt(receipt);
    } else if (pendingOpenActivationRef.current) {
      pendingOpenActivationRef.current = false;
      setActivationSheetOpen(true);
    }
    if (pendingToastRef.current) {
      const toast = pendingToastRef.current;
      pendingToastRef.current = null;
      setAutoToast(toast);
    }
  }, []);

  // Shared At-Checkout Smart Split-Funding simulator for card spends
  const executeSimulatedSpend = useCallback(
    (kind: 'coffee' | 'taxi' | 'tokyo') => {
      const spec =
        kind === 'coffee'
          ? SIMULATED_SPENDS.pacificCoffee
          : kind === 'taxi'
            ? SIMULATED_SPENDS.hkTaxi
            : SIMULATED_SPENDS.sevenElevenTokyo;

      // Close open sheets, focus Wallet tab & JEK Smart Card so user sees the hook + pool roll cleanly
      setPoolSheetOpen(false);
      setActivationSheetOpen(false);
      setCheckoutReceipt(null);
      setActiveTab('wallet');
      setActiveCardIndex(0);

      const routedFundingId: FundingSourceId =
        'forcedFundingId' in spec ? spec.forcedFundingId : primaryFundingId;

      // At-Checkout Smart Split-Funding check (zero refund, zero funding-source switch)
      const currentSpendable = computeSpendableHkd(pockets);
      const triggeredByAuto =
        autoOffsetEnabled &&
        currentSpendable >= MIN_OFFSET_HKD &&
        spec.amountHkd >= autoOffsetThreshold;
      const triggeredByNextSpend =
        !triggeredByAuto && applyNextSpendArmed && currentSpendable >= MIN_OFFSET_HKD;
      const shouldSplitAtCheckout = triggeredByAuto || triggeredByNextSpend;

      let nextPockets: CurrencyPockets = { ...pockets };
      let appliedSplitHkd = 0;
      let breakdownStr: string | undefined;
      let currenciesUsedCount = 0;

      if (shouldSplitAtCheckout) {
        const splitTarget = round2(Math.min(spec.amountHkd, currentSpendable));
        const draw = planCrossCurrencyDraw(pockets, splitTarget, spec.currency);
        nextPockets = { ...draw.nextPockets };
        appliedSplitHkd = draw.totalHkd;
        breakdownStr = formatBreakdownSummary(draw);
        currenciesUsedCount =
          (draw.hkdUsed > 0 ? 1 : 0) + (draw.jpyUsed > 0 ? 1 : 0) + (draw.usdUsed > 0 ? 1 : 0);

        if (triggeredByNextSpend) {
          setApplyNextSpendArmed(false);
        }
      }

      // Credit new JEKash earned on gross spend in original transaction currency (Clause 5.4)
      if (spec.earnCurrency === 'HKD') {
        nextPockets.HKD = round2(nextPockets.HKD + spec.earnOrig);
      } else {
        nextPockets.JPY = Math.round(nextPockets.JPY + spec.earnOrig);
      }

      const idNum = ++seqRef.current;
      const newTx: Transaction = {
        id: `tx-sim-${kind}-${idNum}`,
        merchantKey: spec.merchantKey,
        merchant: spec.merchant,
        location: spec.location,
        timeKey: 'just-now',
        timeLabel: 'Just now',
        currency: spec.currency,
        amountOrig: spec.amountOrig,
        amountHkd: spec.amountHkd,
        earnCurrency: spec.earnCurrency,
        earnOrig: spec.earnOrig,
        earnHkd: spec.earnHkd,
        ratePct: spec.ratePct,
        icon: spec.icon,
        status: spec.status,
        fundingSourceId: routedFundingId,
        offsetHkd: appliedSplitHkd,
        offsetMode:
          appliedSplitHkd > 0 ? (triggeredByAuto ? 'auto' : 'next-spend') : undefined,
        offsetBreakdown: breakdownStr,
      };

      setPockets(nextPockets);
      setTransactions((prev) => [newTx, ...prev]);

      // Queue post-Drop-Hook UI (either Peak-End Savings Receipt OR Activation Sheet after Coffee)
      if (appliedSplitHkd > 0) {
        const bankDiff = round2(Math.max(0, spec.amountHkd - appliedSplitHkd));
        setMonthlySavedHkd((prev) => round2(prev + appliedSplitHkd));
        setOffsetCount((prev) => prev + 1);
        setHasCoffeePrompt(false);

        pendingOpenActivationRef.current = false;
        pendingReceiptRef.current = {
          id: idNum,
          merchantKey: spec.merchantKey,
          merchant: spec.merchant,
          location: spec.location,
          grossHkd: spec.amountHkd,
          jekashAppliedHkd: appliedSplitHkd,
          bankChargedHkd: bankDiff,
          fundingSourceId: routedFundingId,
          currenciesUsedCount: Math.max(1, currenciesUsedCount),
          breakdownSummary: breakdownStr ?? formatHkd(appliedSplitHkd),
          earnCurrency: spec.earnCurrency,
          earnOrig: spec.earnOrig,
          ratePct: spec.ratePct,
          mode: triggeredByAuto ? 'auto' : 'next-spend',
        };
        pendingToastRef.current = {
          id: idNum,
          savedHkd: appliedSplitHkd,
          netPaidHkd: bankDiff,
          merchantKey: spec.merchantKey,
          merchant: spec.merchant,
        };
      } else {
        pendingReceiptRef.current = null;
        pendingToastRef.current = null;
        const postSpendable = computeSpendableHkd(nextPockets);
        if (kind === 'coffee' && !autoOffsetEnabled && !applyNextSpendArmed && postSpendable >= MIN_OFFSET_HKD) {
          setHasCoffeePrompt(true);
          pendingOpenActivationRef.current = true;
        } else {
          pendingOpenActivationRef.current = false;
        }
      }

      // Prepare & launch <1s JEKash Drop Hook
      const hookPayload: DropHookPayload =
        spec.earnCurrency === 'JPY'
          ? {
              id: idNum,
              displayAmount: `¥${Math.round(spec.earnOrig).toLocaleString('en-US')} JPY`,
              caption: `≈ ${formatHkd(spec.earnHkd)} · ${spec.merchant} Tokyo`,
              merchantKey: spec.merchantKey,
              hkdEq: formatHkd(spec.earnHkd),
              currency: 'JPY',
            }
          : {
              id: idNum,
              displayAmount: formatHkd(spec.earnOrig),
              caption: `JEKash added · ${spec.merchant}`,
              merchantKey: spec.merchantKey,
              currency: 'HKD',
            };

      setLastDropHook(hookPayload);
      setDropHook(hookPayload);

      // Update 5-step Golden Path progress
      setProgress((prev) => ({
        ...prev,
        simulatedCoffee: prev.simulatedCoffee || kind === 'coffee',
        triggeredCheckoutSplit: prev.triggeredCheckoutSplit || appliedSplitHkd > 0,
        enabledApplePayOrBonus: prev.enabledApplePayOrBonus || kind === 'tokyo',
      }));
    },
    [pockets, primaryFundingId, autoOffsetEnabled, autoOffsetThreshold, applyNextSpendArmed]
  );

  const handleToggleAutoOffset = useCallback((enabled: boolean) => {
    setAutoOffsetEnabled(enabled);
    if (enabled) {
      setApplyNextSpendArmed(false);
      setHasCoffeePrompt(false);
      setProgress((prev) => ({ ...prev, armedCheckoutOffset: true }));
    }
  }, []);

  const handleToggleNextSpendArmed = useCallback(() => {
    setApplyNextSpendArmed((prev) => {
      const next = !prev;
      if (next) {
        setAutoOffsetEnabled(false);
        setHasCoffeePrompt(false);
        setProgress((p) => ({ ...p, armedCheckoutOffset: true }));
      }
      return next;
    });
  }, []);

  const handleSetApplePayDefault = useCallback(() => {
    setApplePayDefault(true);
    setProgress((prev) => ({ ...prev, enabledApplePayOrBonus: true }));
  }, []);

  const handleToggleApplePayDefault = useCallback(() => {
    setApplePayDefault((prev) => {
      const next = !prev;
      if (next) {
        setProgress((p) => ({ ...p, enabledApplePayOrBonus: true }));
      }
      return next;
    });
  }, []);

  const handleReplayDropHook = useCallback(() => {
    const idNum = ++seqRef.current;
    setPoolSheetOpen(false);
    setActivationSheetOpen(false);
    setCheckoutReceipt(null);
    pendingReceiptRef.current = null;
    pendingOpenActivationRef.current = false;
    pendingToastRef.current = null;
    setDropHook({
      ...lastDropHook,
      id: idNum,
    });
  }, [lastDropHook]);

  const handleResetDemo = useCallback(() => {
    setActiveTab('wallet');
    setActiveCardIndex(0);
    setPrimaryFundingId('hsbc-visa');
    setRevealCredentials(false);
    setPockets({ ...INITIAL_POCKETS });
    setTransactions(INITIAL_TRANSACTIONS.map((tx) => ({ ...tx })));
    setAutoOffsetEnabled(false);
    setAutoOffsetThreshold(10);
    setApplyNextSpendArmed(false);
    setHasCoffeePrompt(false);
    setApplePayDefault(false);
    setMonthlySavedHkd(INITIAL_MONTHLY_SAVED_HKD);
    setOffsetCount(INITIAL_OFFSET_COUNT);
    setPoolSheetOpen(false);
    setActivationSheetOpen(false);
    setCheckoutReceipt(null);
    setDropHook(null);
    setAutoToast(null);
    pendingReceiptRef.current = null;
    pendingOpenActivationRef.current = false;
    pendingToastRef.current = null;
    setProgress(INITIAL_PROGRESS);
    setLastDropHook({
      id: 0,
      displayAmount: 'HK$1.44',
      caption: 'JEKash added · Pacific Coffee',
      merchantKey: 'coffee',
      currency: 'HKD',
    });
    setInfoNotice(t.demoResetNotice);
  }, [t.demoResetNotice]);

  const activeCard = JEK_CARDS[activeCardIndex];
  const isViewingJekCard = activeCard.kind === 'smart';

  const headerTitle =
    activeTab === 'wallet' ? t.headerWallet : activeTab === 'ride' ? t.headerRide : t.headerMe;

  // Core Interactive Mobile Application Surface (shared across Desktop iPhone & Mobile Fullscreen)
  const mobileAppContent = (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-transparent">
      {/* Subtle Auto-Save Confirmation Toast */}
      <AnimatePresence>
        {autoToast && (
          <motion.div
            key={autoToast.id}
            initial={{ opacity: 0, y: -18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            onClick={() => setAutoToast(null)}
            className="absolute left-4 right-4 top-2 z-30 flex cursor-pointer items-center justify-between gap-2 rounded-[18px] border border-[#C8FF2E]/40 bg-[#131810]/95 px-3.5 py-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.72)] backdrop-blur-md"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#C8FF2E] text-[#090C06]">
                <Zap className="h-3.5 w-3.5 fill-[#090C06]" />
              </span>
              <div className="leading-tight tabular-nums">
                <div className="text-[12px] font-bold text-[#F5F8F3]">
                  {t.autoSaveToastTitle(
                    formatHkd(autoToast.savedHkd),
                    formatHkd(autoToast.netPaidHkd)
                  )}
                </div>
                <div className="text-[10.5px] text-[#9EA79A]">
                  {t.autoSaveToastSub(t.merchants[autoToast.merchantKey].short)}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Info Toast */}
      <AnimatePresence>
        {infoNotice && !autoToast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="pointer-events-none absolute left-1/2 top-2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/[0.12] bg-[#181B16]/95 px-3.5 py-1.5 font-mono text-[10.5px] text-[#DCE2D8] shadow-lg backdrop-blur-md"
          >
            {infoNotice}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Variant A Restraint Top Header */}
      <header className="flex shrink-0 items-center justify-between px-5 pt-2 pb-3">
        <h1 className="font-display text-[21px] font-bold leading-none tracking-[-0.03em] text-[#F5F8F3]">
          {headerTitle}
        </h1>

        <div className="flex items-center gap-2">
          {/* Discreet compact Demo pill exclusively on Mobile (<960px) */}
          {!isDesktop && (
            <button
              type="button"
              onClick={() => setMobileDemoOpen(true)}
              className="inline-flex h-[32px] items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C8FF2E]/35 bg-[#C8FF2E]/[0.12] px-3 font-mono text-[10.5px] font-semibold text-[#C8FF2E]"
            >
              <SlidersHorizontal className="h-3 w-3" />
              {t.demoPill}
            </button>
          )}

          <button
            type="button"
            aria-label={t.notificationsAria}
            onClick={() => setInfoNotice(t.infoPoolSummary(formatHkd(spendableHkd), autoOffsetEnabled))}
            className="relative flex h-[34px] w-[34px] items-center justify-center rounded-full border border-white/[0.085] bg-gradient-to-b from-[#1B1E19] to-[#121511] text-[#D5DBD2] transition-colors hover:border-white/[0.16]"
          >
            <Bell className="h-[15px] w-[15px]" strokeWidth={1.75} />
            <span
              className="absolute right-[7px] top-[7px] h-[5px] w-[5px] rounded-full bg-[#C8FF2E]"
              style={{ boxShadow: '0 0 6px rgba(200, 255, 46, 0.75)' }}
            />
          </button>
        </div>
      </header>

      {/* Scrollable Main Tab Viewport */}
      <main className="screen-scroll flex-1 overflow-y-auto">
        {activeTab === 'wallet' && (
          <motion.div
            key="tab-wallet"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="flex flex-col pb-[106px]"
          >
            <WalletCardStack
              className="mx-4 mb-2.5 shrink-0"
              cards={JEK_CARDS}
              activeIndex={activeCardIndex}
              applePayDefault={applePayDefault}
              primaryFundingId={primaryFundingId}
              revealCredentials={revealCredentials}
              onSelectIndex={handleSelectCardIndex}
              onCycleNext={handleCycleCard}
              stackConfig={stackConfig}
              glareConfig={glareConfig}
            />

            <CardCredentialsStrip
              card={activeCard}
              primaryFundingId={primaryFundingId}
              revealed={revealCredentials}
              onToggleReveal={() => setRevealCredentials((prev) => !prev)}
              onSetPrimaryFunding={(id) => {
                setPrimaryFundingId(id);
                setInfoNotice(`${t.fundingFullLabels[id]} · ${t.activeFundingPill}`);
              }}
            />

            {isViewingJekCard ? (
              <UnifiedJEKashCard
                pockets={pockets}
                spendableHkd={spendableHkd}
                autoOffsetEnabled={autoOffsetEnabled}
                autoOffsetThreshold={autoOffsetThreshold}
                applyNextSpendArmed={applyNextSpendArmed}
                showActivatePrompt={hasCoffeePrompt}
                onOpenPoolSheet={handleOpenPoolSheet}
                onOpenActivationSheet={() => setActivationSheetOpen(true)}
                onToggleAutoApply={handleToggleAutoOffset}
                onToggleNextSpendArmed={handleToggleNextSpendArmed}
              />
            ) : (
              <FundingCardSummaryCard
                card={activeCard}
                transactions={transactions}
                onBackToJekCard={() => handleSelectCardIndex(0)}
              />
            )}

            <ActivityCard
              transactions={transactions}
              filterFundingId={isViewingJekCard ? undefined : activeCard.fundingId}
              maxRows={isViewingJekCard ? 4 : 8}
              onSeeAllLedger={() => setActiveTab('me')}
            />
          </motion.div>
        )}

        {activeTab === 'ride' && (
          <motion.div
            key="tab-ride"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <RideScreen
              autoOffsetEnabled={autoOffsetEnabled}
              applyNextSpendArmed={applyNextSpendArmed}
              spendableHkd={spendableHkd}
              onSimulateTaxiRide={() => executeSimulatedSpend('taxi')}
            />
          </motion.div>
        )}

        {activeTab === 'me' && (
          <motion.div
            key="tab-me"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <MeScreen
              transactions={transactions}
              spendableHkd={spendableHkd}
              monthlySavedHkd={monthlySavedHkd}
              offsetCount={offsetCount}
              primaryFundingId={primaryFundingId}
              autoOffsetEnabled={autoOffsetEnabled}
              autoOffsetThreshold={autoOffsetThreshold}
              applePayDefault={applePayDefault}
              isDesktop={isDesktop}
              onOpenPoolSheet={handleOpenPoolSheet}
              onToggleAutoOffset={handleToggleAutoOffset}
              onChangeThreshold={setAutoOffsetThreshold}
              onToggleApplePayDefault={handleToggleApplePayDefault}
            />
          </motion.div>
        )}
      </main>

      {/* Onyx-Trellis Floating 3-Tab Dark Pill Bottom Navigation */}
      <FloatingNavBar activeTab={activeTab} onChangeTab={setActiveTab} />

      {/* Unified Multi-Currency Pool Breakdown Bottom Sheet (Read-Only) */}
      <PoolBreakdownSheet
        open={poolSheetOpen}
        pockets={pockets}
        spendableHkd={spendableHkd}
        onClose={() => setPoolSheetOpen(false)}
      />

      {/* At-Checkout Activation Sheet (Auto-Apply First vs Apply to Next Spend Only) */}
      <NextSpendActivationSheet
        open={activationSheetOpen}
        pockets={pockets}
        spendableHkd={spendableHkd}
        primaryFundingId={primaryFundingId}
        autoOffsetThreshold={autoOffsetThreshold}
        onChangeThreshold={setAutoOffsetThreshold}
        onEnableAutoApply={() => {
          handleToggleAutoOffset(true);
          setActivationSheetOpen(false);
        }}
        onArmNextSpendOnly={() => {
          setApplyNextSpendArmed(true);
          setAutoOffsetEnabled(false);
          setHasCoffeePrompt(false);
          setProgress((p) => ({ ...p, armedCheckoutOffset: true }));
          setActivationSheetOpen(false);
        }}
        onClose={() => setActivationSheetOpen(false)}
      />

      {/* Peak-End At-Checkout Savings Receipt Sheet */}
      <CheckoutSavingsSheet
        receipt={checkoutReceipt}
        applePayDefault={applePayDefault}
        onSetApplePayDefault={handleSetApplePayDefault}
        onClose={() => setCheckoutReceipt(null)}
      />

      {/* <1s JEKash Earn Drop Hook Fullscreen Overlay */}
      <JEKashDropHook
        payload={dropHook}
        config={dropHookConfig}
        onComplete={handleDropHookComplete}
      />
    </div>
  );

  // Unobtrusive Top-Left Switcher Pills:
  // Clean default deployed view shows ONLY EN | 繁中; Full App | Component Lab pill appears in ?mode=lab or ?demo=1
  const modePill = (
    <div className="fixed left-4 top-4 z-50 flex flex-wrap items-center gap-2">
      {(demoMode || viewMode === 'lab') && (
        <div className="flex items-center gap-1 rounded-full border border-white/[0.11] bg-[#131612]/92 p-1 shadow-[0_12px_30px_rgba(0,0,0,0.65)] backdrop-blur-md">
          <button
            type="button"
            onClick={() => switchViewMode('app')}
            className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-mono text-[10.5px] font-semibold transition-colors ${
              viewMode === 'app' ? 'text-[#090C06]' : 'text-[#9EA79A] hover:text-white'
            }`}
          >
            {viewMode === 'app' && (
              <motion.span
                layoutId="viewModePill"
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute inset-0 rounded-full bg-[#C8FF2E]"
              />
            )}
            <Smartphone className="relative z-10 h-3 w-3" />
            <span className="relative z-10">{t.modeFullApp}</span>
          </button>

          <button
            type="button"
            onClick={() => switchViewMode('lab')}
            className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-mono text-[10.5px] font-semibold transition-colors ${
              viewMode === 'lab' ? 'text-[#090C06]' : 'text-[#9EA79A] hover:text-white'
            }`}
          >
            {viewMode === 'lab' && (
              <motion.span
                layoutId="viewModePill"
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute inset-0 rounded-full bg-[#C8FF2E]"
              />
            )}
            <FlaskConical className="relative z-10 h-3 w-3" />
            <span className="relative z-10">{t.modeLab}</span>
          </button>
        </div>
      )}

      {/* Compact EN | 繁中 Language Pill */}
      <div
        role="group"
        aria-label="Language"
        className="flex items-center gap-0.5 rounded-full border border-white/[0.11] bg-[#131612]/92 p-1 shadow-[0_12px_30px_rgba(0,0,0,0.65)] backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => setLang('en')}
          className={`relative whitespace-nowrap rounded-full px-2.5 py-1.5 font-mono text-[10.5px] font-semibold transition-colors ${
            lang === 'en' ? 'text-[#090C06]' : 'text-[#9EA79A] hover:text-white'
          }`}
        >
          {lang === 'en' && (
            <motion.span
              layoutId="langPill"
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className="absolute inset-0 rounded-full bg-[#C8FF2E]"
            />
          )}
          <span className="relative z-10">{t.langEn}</span>
        </button>

        <button
          type="button"
          onClick={() => setLang('zh-HK')}
          className={`relative whitespace-nowrap rounded-full px-2.5 py-1.5 font-mono text-[10.5px] font-semibold transition-colors ${
            lang === 'zh-HK' ? 'text-[#090C06]' : 'text-[#9EA79A] hover:text-white'
          }`}
        >
          {lang === 'zh-HK' && (
            <motion.span
              layoutId="langPill"
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className="absolute inset-0 rounded-full bg-[#C8FF2E]"
            />
          )}
          <span className="relative z-10">{t.langZh}</span>
        </button>
      </div>
    </div>
  );

  // COMPONENT LAB WORKBENCH VIEW (accessible via mode pill or ?mode=lab)
  if (viewMode === 'lab') {
    return (
      <I18nProvider lang={lang} setLang={setLang}>
        <div className="relative min-h-screen w-full overflow-x-hidden bg-[#050604]">
          {modePill}
          <MotionLabView
            glareConfig={glareConfig}
            stackConfig={stackConfig}
            dropHookConfig={dropHookConfig}
            onChangeGlareConfig={setGlareConfig}
            onChangeStackConfig={setStackConfig}
            onChangeDropHookConfig={setDropHookConfig}
            onResetAllConfigs={handleResetMotionConfigs}
          />
        </div>
      </I18nProvider>
    );
  }

  // MOBILE MODE (< 960px): Native full-screen mobile app + slide-up Demo drawer
  if (!isDesktop) {
    return (
      <I18nProvider lang={lang} setLang={setLang}>
        <div
          className="relative flex h-[100dvh] w-full flex-col overflow-hidden"
          style={{
            background:
              'radial-gradient(ellipse 95% 36% at 22% 4%, rgba(200, 255, 46, 0.065) 0%, rgba(8, 10, 7, 0) 70%), #080A07',
            paddingTop: 'env(safe-area-inset-top)',
            paddingBottom: 'env(safe-area-inset-bottom)',
          }}
        >
          {mobileAppContent}

          <AnimatePresence>
            {mobileDemoOpen && (
              <div className="fixed inset-0 z-50 flex flex-col justify-end">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setMobileDemoOpen(false)}
                  className="absolute inset-0 bg-black/75 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                  className="relative z-10"
                >
                  {demoMode ? (
                    <DemoSimulatorPanel
                      variant="drawer"
                      pockets={pockets}
                      spendableHkd={spendableHkd}
                      primaryFundingId={primaryFundingId}
                      autoOffsetEnabled={autoOffsetEnabled}
                      autoOffsetThreshold={autoOffsetThreshold}
                      applyNextSpendArmed={applyNextSpendArmed}
                      monthlySavedHkd={monthlySavedHkd}
                      progress={progress}
                      onSimulateCoffee={() => executeSimulatedSpend('coffee')}
                      onSimulateTaxi={() => executeSimulatedSpend('taxi')}
                      onSimulateSevenEleven={() => executeSimulatedSpend('tokyo')}
                      onReplayDropHook={handleReplayDropHook}
                      onResetDemo={handleResetDemo}
                      onOpenLab={() => switchViewMode('lab')}
                      onCloseDrawer={() => setMobileDemoOpen(false)}
                    />
                  ) : (
                    <div className="w-full rounded-t-[28px] border-t border-white/[0.12] bg-gradient-to-b from-[#171A16] to-[#0D0F0C] px-5 pt-3 pb-7">
                      <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-white/20" />
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8E978B]">
                          {t.simSectionTitle}
                        </span>
                        <div className="flex items-center rounded-full border border-white/[0.1] bg-[#0B0D0A] p-0.5">
                          <button
                            type="button"
                            onClick={() => setLang('en')}
                            className={`rounded-full px-2.5 py-1 font-mono text-[9.5px] font-semibold ${
                              lang === 'en' ? 'bg-[#C8FF2E] text-[#090C06]' : 'text-[#8B9387]'
                            }`}
                          >
                            {t.langEn}
                          </button>
                          <button
                            type="button"
                            onClick={() => setLang('zh-HK')}
                            className={`rounded-full px-2.5 py-1 font-mono text-[9.5px] font-semibold ${
                              lang === 'zh-HK' ? 'bg-[#C8FF2E] text-[#090C06]' : 'text-[#8B9387]'
                            }`}
                          >
                            {t.langZh}
                          </button>
                        </div>
                      </div>
                      <QuickTriggerActions
                        onSimulateCoffee={() => executeSimulatedSpend('coffee')}
                        onSimulateTaxi={() => executeSimulatedSpend('taxi')}
                        onSimulateSevenEleven={() => executeSimulatedSpend('tokyo')}
                        onReplayDropHook={handleReplayDropHook}
                        onResetDemo={handleResetDemo}
                        onAfterAction={() => setMobileDemoOpen(false)}
                      />
                    </div>
                  )}
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </I18nProvider>
    );
  }

  // DESKTOP PRESENTATION SHELL (>= 960px):
  // Default clean online view: Centered iPhone 16 Pro ONLY + discreet collapsed corner trigger button
  // Optional ?demo=1 view: Shows right-side Live Demo Simulator panel for guided walkthroughs
  return (
    <I18nProvider lang={lang} setLang={setLang}>
      <div
        className="relative flex h-screen w-screen items-center justify-center overflow-hidden px-6 py-4"
        style={{
          background:
            'radial-gradient(ellipse 68% 48% at 50% 42%, rgba(200, 255, 46, 0.04) 0%, rgba(10, 12, 9, 0) 68%), linear-gradient(180deg, #0C0E0A 0%, #070806 58%, #040504 100%)',
        }}
      >
        {modePill}
        <div className="flex items-center justify-center gap-8 lg:gap-12">
          {/* Centered Dark Titanium iPhone 16 Pro Shell */}
          <IPhoneFrame>{mobileAppContent}</IPhoneFrame>

          {/* Optional Right Demo Simulator Panel (only when ?demo=1) */}
          {demoMode && (
            <AnimatePresence mode="wait">
              {!panelCollapsed ? (
                <motion.aside
                  key="sim-expanded"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 24 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                >
                  <DemoSimulatorPanel
                    variant="desktop"
                    pockets={pockets}
                    spendableHkd={spendableHkd}
                    primaryFundingId={primaryFundingId}
                    autoOffsetEnabled={autoOffsetEnabled}
                    autoOffsetThreshold={autoOffsetThreshold}
                    applyNextSpendArmed={applyNextSpendArmed}
                    monthlySavedHkd={monthlySavedHkd}
                    progress={progress}
                    onSimulateCoffee={() => executeSimulatedSpend('coffee')}
                    onSimulateTaxi={() => executeSimulatedSpend('taxi')}
                    onSimulateSevenEleven={() => executeSimulatedSpend('tokyo')}
                    onReplayDropHook={handleReplayDropHook}
                    onResetDemo={handleResetDemo}
                    onCollapse={() => setPanelCollapsed(true)}
                  />
                </motion.aside>
              ) : (
                <motion.button
                  key="sim-collapsed"
                  type="button"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  onClick={() => setPanelCollapsed(false)}
                  className="fixed right-6 top-6 inline-flex items-center gap-2 rounded-full border border-[#C8FF2E]/35 bg-[#141713]/90 px-4 py-2.5 font-mono text-[11px] font-semibold text-[#C8FF2E] shadow-xl backdrop-blur-md hover:bg-[#1B2018]"
                >
                  <PanelRightOpen className="h-4 w-4" />
                  <span>{t.simExpandBtn}</span>
                </motion.button>
              )}
            </AnimatePresence>
          )}
        </div>

        {/* Clean default view: Discreet collapsed bottom-right icon button for triggering simulated spends */}
        {!demoMode && (
          <QuickTriggerPopover
            onSimulateCoffee={() => executeSimulatedSpend('coffee')}
            onSimulateTaxi={() => executeSimulatedSpend('taxi')}
            onSimulateSevenEleven={() => executeSimulatedSpend('tokyo')}
            onReplayDropHook={handleReplayDropHook}
            onResetDemo={handleResetDemo}
          />
        )}
      </div>
    </I18nProvider>
  );
}

export default App;
