import type { FundingSourceId, TxStatus } from '../types';

export type Lang = 'en' | 'zh-HK';

export type MerchantKey =
  | 'citysuper'
  | 'cathay'
  | 'lawson'
  | 'hotel-preauth'
  | 'taxi-central'
  | 'appstore-refund'
  | 'coffee'
  | 'taxi-ride'
  | 'seven-eleven';

export type TimeKey = 'just-now' | 'yesterday' | '2d' | '4d-fx' | '5d' | '6d' | '7d';

export function getInitialLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  const raw = (new URLSearchParams(window.location.search).get('lang') || '').toLowerCase();
  if (raw === 'zh-hk' || raw === 'zh' || raw === 'zh-tw' || raw === 'tc') {
    return 'zh-HK';
  }
  return 'en';
}

export interface Translations {
  // Mode & Language Bar
  modeFullApp: string;
  modeLab: string;
  langEn: string;
  langZh: string;

  // App Headers & Tabs
  headerWallet: string;
  headerRide: string;
  headerMe: string;
  tabRide: string;
  tabWallet: string;
  tabMe: string;
  demoPill: string;
  notificationsAria: string;
  demoResetNotice: string;
  infoPoolSummary: (pool: string, autoOn: boolean) => string;

  // Card Deck, Faces & Credentials Strip
  switchCard: string;
  applePayDefaultTag: string;
  fundingBadgeOnJek: (shortLabel: string) => string;
  linkedFundingTag: string;
  activeFundingPill: string;
  setPrimaryFundingBtn: string;
  fundingShortLabels: Record<FundingSourceId, string>;
  fundingFullLabels: Record<FundingSourceId, string>;
  cardSubtitles: {
    'jek-platinum': string;
    'hsbc-visa': string;
    'mc-usd': string;
  };
  credCardNumberLabel: string;
  credExpiryLabel: string;
  credCvvLabel: string;
  credCopyBtn: string;
  credCopiedBtn: string;
  credRevealAria: string;
  credHideAria: string;
  credTokenizedTitle: string;
  credTokenizedSub: string;

  // Card-Scoped Funding Source Summary Card
  fundingSummaryEyebrow: string;
  backToJekCard: string;
  monthlyRoutedSpend: string;
  jekashEarnedViaCard: string;
  fundingAutoApplyNote: string;

  // Unified JEKash Pool Card (At-Checkout Smart Split-Funding Controls)
  unifiedJEKash: string;
  pooledSummaryPill: string;
  autoApplyToggleLabel: string;
  applyNextSpendBtn: string;
  applyNextSpendArmedBtn: string;
  activateNextSpendCta: (amt: string) => string;
  statusBothOff: string;
  statusNextArmed: (amt: string) => string;
  statusAutoActive: (amt: string) => string;
  autoOffsetOff: string;
  autoOffsetAll: string;
  autoOffsetMin: (threshold: number) => string;
  fxZeroPill: string;
  belowMinUnlock: (neededHkd: string) => string;

  // Recent Activity & Statuses (Strictly Read-Only History)
  recentActivity: string;
  filteredActivityTitle: (shortCard: string) => string;
  seeAllLedger: string;
  spendsCount: (count: number) => string;
  preAuthPendingHint: string;
  refundRecreditedHint: string;
  jekashSplitBadge: (amt: string) => string;
  netPaidInline: (amt: string) => string;
  viaFundingTag: (shortCard: string) => string;
  statusLabels: Record<TxStatus, string>;
  autoSaveToastTitle: (saved: string, net: string) => string;
  autoSaveToastSub: (merchant: string) => string;
  merchants: Record<MerchantKey, { name: string; location: string; short: string }>;
  timeLabels: Record<TimeKey, string>;

  // Pool Breakdown Sheet (Read-Only Zero-Config)
  poolSheetTitle: string;
  poolSheetSub: string;
  spendablePoolNow: string;
  zeroFxBadge: string;
  autoPoolRuleNote: string;
  currencyNames: { HKD: string; JPY: string; USD: string };
  currencyNotes: { HKD: string; JPY: string; USD: string };
  clause53Footnote: string;

  // Next-Spend Activation Sheet (At-Checkout Setup)
  activationEyebrow: string;
  activationTitle: (amt: string) => string;
  activationPoolSummaryLabel: string;
  activationPoolFeeTag: string;
  activationExplanation: (fundingLabel: string) => string;
  activationPrimaryCta: string;
  activationSecondaryCta: string;
  thresholdLabel: string;
  thresholdAll: string;
  thresholdTen: string;
  thresholdFifty: string;

  // Checkout Savings Receipt Sheet (Peak-End Split-Funding Proof)
  savingsEyebrow: string;
  savingsHeadline: (amt: string) => string;
  savingsSub: (fundingLabel: string) => string;
  receiptJekashApplied: (count: number) => string;
  receiptChargedToBank: (fundingLabel: string) => string;
  receiptNewEarned: (ratePct: number) => string;
  complianceSplitTag: string;
  setApplePayTitle: string;
  setApplePaySub: string;
  applePayConfirmedTitle: string;
  applePayConfirmedSub: string;
  setAction: string;
  doneAction: string;

  // <1s Drop Hook
  dropCaptionHkd: (merchantShort: string) => string;
  dropCaptionJpy: (merchantShort: string, hkdEq: string) => string;
  tapToContinue: string;

  // Ride Tab
  rideEyebrow: string;
  rideEta: string;
  rideTitle: string;
  rideSub: string;
  ridePickup: string;
  ridePickupSub: string;
  rideDropoff: string;
  rideDropoffSub: string;
  rideAutoOn: (pool: string) => string;
  rideAutoOff: string;
  rideCompleteCta: string;
  ridePlaceholderTitle: string;
  ridePlaceholderBody: string;

  // Me Tab (Account-Scoped 4 Domains + Per-Card Breakdown + Full Ledger)
  accountName: string;
  accountVerifiedBadge: string;
  savedThisMonthLabel: string;
  offsetsCount: (count: number) => string;
  totalCardSpendLabel: string;
  poolAvailableTiny: (pool: string) => string;
  perCardBreakdownTitle: string;
  jekashOffsetLegend: string;
  allTransactionsTitle: string;
  ledgerFilters: {
    all: string;
    hsbc: string;
    mc: string;
    offsets: string;
  };
  ledgerEmptyHint: string;
  redemptionPaymentsEyebrow: string;
  priorityAutoApplyTitle: string;
  priorityAutoApplySub: string;
  thresholdShortAll: string;
  applePayCardTitle: string;
  applePayActiveSub: string;
  applePayGuidanceSub: string;
  applePaySetDefaultPill: string;
  applePayDefaultCheckPill: string;
  termsAccordionTitle: string;
  clause53Lead: string;
  clause53Body: string;
  clause54Lead: string;
  clause54Body: string;
  authRuleLead: string;
  authRuleBody: string;

  // Live Demo Simulator
  simBadge: string;
  simTitle: string;
  simExpandBtn: string;
  goldenPathTitle: string;
  goldenSteps: [string, string, string, string, string];
  simSectionTitle: string;
  simCoffeeTitle: string;
  simCoffeeSub: string;
  simTaxiTitle: string;
  simTaxiSub: string;
  simTokyoTitle: string;
  simTokyoSub: string;
  replayHookBtn: string;
  resetDemoBtn: string;
  openLabMobileBtn: string;
  telemetryTitle: string;
  telemetryPool: (amt: string) => string;
  telemetryAutoOffset: string;
  telemetrySaved: string;
  telemetryFunding: string;
  onWord: string;
  offWord: string;

  // Component Lab
  labBadge: string;
  labTitle: string;
  labSourceLabel: string;
  labTabs: {
    glare: string;
    stack: string;
    drop: string;
  };
  labStageTag: string;
  labTriggerGlare: string;
  labApplePayDefault: string;
  labApplePayStandard: string;
  labGlareHint: string;
  labStackHint: string;
  labDropIdleHint: string;
  labReplayHkd: string;
  labReplayJpy: string;
  labAutoLoop: (on: boolean) => string;
  labTuningEyebrow: string;
  labResetSingle: string;
  labCopyJson: string;
  labCopiedJson: string;
  labResetAll: string;
  labLiveSyncLead: string;
  labLiveSyncBody: string;
  labSliders: {
    maxTilt: string;
    parallaxDepth: string;
    glareOpacity: string;
    glareAngle: string;
    glareVelocity: string;
    springStiffness: string;
    springDamping: string;
    peekOffsetY: string;
    scaleStep: string;
    exitLiftY: string;
    swipeThreshold: string;
    dropDistance: string;
    startRotate: string;
    midRotate: string;
    dropDuration: string;
    totalDuration: string;
    boxContour: string;
    glowIntensity: string;
    scrimOpacity: string;
    boxRecoil: string;
  };
}

export const TRANSLATIONS: Record<Lang, Translations> = {
  en: {
    modeFullApp: 'Full App',
    modeLab: 'Component Lab',
    langEn: 'EN',
    langZh: '繁中',

    headerWallet: 'JEK Wallet',
    headerRide: 'JEK Ride',
    headerMe: 'Me & Ledger',
    tabRide: 'Ride',
    tabWallet: 'Wallet',
    tabMe: 'Me',
    demoPill: 'Demo',
    notificationsAria: 'Notifications',
    demoResetNotice: 'Demo reset · Unified Pool HK$59.04',
    infoPoolSummary: (pool, autoOn) => `Pool ${pool} · Priority Auto-Apply ${autoOn ? 'ON' : 'OFF'}`,

    switchCard: 'Switch Card',
    applePayDefaultTag: ' · Default',
    fundingBadgeOnJek: (shortLabel) => `Funding: ${shortLabel}`,
    linkedFundingTag: 'LINKED FUNDING',
    activeFundingPill: 'Active Funding ✓',
    setPrimaryFundingBtn: 'Set as Primary',
    fundingShortLabels: {
      'hsbc-visa': 'HSBC **9485',
      'mc-usd': 'MC **9405',
    },
    fundingFullLabels: {
      'hsbc-visa': 'HSBC Visa **9485',
      'mc-usd': 'Mastercard **9405',
    },
    cardSubtitles: {
      'jek-platinum': 'Smart Funding Card',
      'hsbc-visa': 'HKD · Linked Funding',
      'mc-usd': 'USD · Multi-FX Funding',
    },
    credCardNumberLabel: 'CARD NO.',
    credExpiryLabel: 'EXP',
    credCvvLabel: 'CVV',
    credCopyBtn: 'Copy',
    credCopiedBtn: 'Copied ✓',
    credRevealAria: 'Show card number and CVV',
    credHideAria: 'Hide card number and CVV',
    credTokenizedTitle: 'Tokenized Funding Source',
    credTokenizedSub: 'Raw card number & CVV not stored',

    fundingSummaryEyebrow: 'LINKED FUNDING SOURCE',
    backToJekCard: 'Back to JEK Card',
    monthlyRoutedSpend: 'Monthly Routed Spend',
    jekashEarnedViaCard: 'JEKash Earned via Card',
    fundingAutoApplyNote:
      'JEKash auto-applies before charging this card when you pay with JEK Card.',

    unifiedJEKash: 'Unified JEKash',
    pooledSummaryPill: '3 currencies · 0% pool fee',
    autoApplyToggleLabel: 'Auto-Apply First',
    applyNextSpendBtn: 'Apply to Next Spend',
    applyNextSpendArmedBtn: 'Armed · Next Spend ✓',
    activateNextSpendCta: (amt) => `Activate for Next Spend · ${amt}`,
    statusBothOff: 'Auto-applies JEKash at checkout · Bank card pays the difference',
    statusNextArmed: (amt) => `Armed for Next Spend · Up to ${amt} off at checkout`,
    statusAutoActive: (amt) => `Auto-Apply Active · Next swipe saves up to ${amt}`,
    autoOffsetOff: 'Auto-Apply: Off',
    autoOffsetAll: 'Auto-Apply: All',
    autoOffsetMin: (threshold) => `Auto-Apply: ≥ HK$${threshold}`,
    fxZeroPill: '0% FX',
    belowMinUnlock: (needed) => `${needed} more to unlock your next checkout offset`,

    recentActivity: 'JEK Card Activity',
    filteredActivityTitle: (shortCard) => `${shortCard} Activity`,
    seeAllLedger: 'All Ledger',
    spendsCount: (count) => `${count} txns`,
    preAuthPendingHint: 'Hold · No split applied until settled',
    refundRecreditedHint: 'Refunded · JEKash re-credited',
    jekashSplitBadge: (amt) => `JEKash -${amt}`,
    netPaidInline: (amt) => `Paid ${amt}`,
    viaFundingTag: (shortCard) => `via ${shortCard}`,
    statusLabels: {
      posted: 'Posted',
      authorized: 'Authorized',
      'pre-auth': 'Pre-Auth',
      refunded: 'Refunded',
    },
    autoSaveToastTitle: (saved, net) => `Saved ${saved} at Checkout · Paid ${net}`,
    autoSaveToastSub: (merchant) => `${merchant} · Split at checkout · Bank paid difference`,
    merchants: {
      citysuper: { name: "City'super", location: 'IFC', short: "City'super" },
      cathay: { name: 'Cathay Pacific', location: 'HK', short: 'Cathay Pacific' },
      lawson: { name: 'Lawson', location: 'Shibuya', short: 'Lawson Shibuya' },
      'hotel-preauth': { name: 'Hotel Pre-Auth', location: 'Tokyo', short: 'Tokyo Hotel' },
      'taxi-central': { name: 'HK Taxi', location: 'Central', short: 'HK Taxi' },
      'appstore-refund': { name: 'Refund · App Store', location: 'HK', short: 'App Store' },
      coffee: { name: 'Pacific Coffee', location: 'Central', short: 'Pacific Coffee' },
      'taxi-ride': { name: 'HK Taxi', location: 'JEK Ride', short: 'HK Taxi' },
      'seven-eleven': { name: '7-Eleven', location: 'Shinjuku, Tokyo', short: '7-Eleven Tokyo' },
    },
    timeLabels: {
      'just-now': 'Just now',
      yesterday: 'Yesterday',
      '2d': '2d ago',
      '4d-fx': '4d ago · 0% FX',
      '5d': '5d ago',
      '6d': '6d ago',
      '7d': '7d ago',
    },

    poolSheetTitle: 'Unified JEKash Pool',
    poolSheetSub: 'Auto-pooled across 20+ currencies · 0% pool fee',
    spendablePoolNow: 'Spendable Pool Now',
    zeroFxBadge: '0% POOL FEE',
    autoPoolRuleNote:
      'At checkout, matching currency draws first and remaining JEKash balances auto-pool into HKD at 0% pool fee. Your funding card pays only the difference.',
    currencyNames: {
      HKD: 'Hong Kong Dollar',
      JPY: 'Japanese Yen',
      USD: 'US Dollar',
    },
    currencyNotes: {
      HKD: 'Base currency · 1:1',
      JPY: '100 JPY = HK$5.125 · 0% FX',
      USD: '1 USD = HK$7.80 · 0% FX',
    },
    clause53Footnote:
      'Clause 5.3: Promotional loyalty credit split at checkout for JEK Card spend only. Non-withdrawable, zero external refunds.',

    activationEyebrow: 'AT-CHECKOUT SPLIT-FUNDING',
    activationTitle: (amt) => `Use ${amt} on Your Next Spend`,
    activationPoolSummaryLabel: 'Unified Pool Ready to Apply',
    activationPoolFeeTag: '0% POOL FEE',
    activationExplanation: (fundingLabel) =>
      `Deducted automatically at checkout — your funding card (${fundingLabel}) pays only the difference. No switching funding sources, no refunds.`,
    activationPrimaryCta: 'Turn On Auto-Apply JEKash First',
    activationSecondaryCta: 'Apply to Next Spend Only',
    thresholdLabel: 'Auto-Apply Threshold',
    thresholdAll: 'All spends',
    thresholdTen: '≥ HK$10',
    thresholdFifty: '≥ HK$50',

    savingsEyebrow: 'AT-CHECKOUT SAVINGS RECEIPT',
    savingsHeadline: (amt) => `Saved ${amt} at Checkout`,
    savingsSub: (fundingLabel) => `Automatically split with ${fundingLabel}`,
    receiptJekashApplied: (count) =>
      `JEKash Applied (${count} ${count === 1 ? 'currency' : 'currencies'} · 0% pool fee)`,
    receiptChargedToBank: (fundingLabel) => `Charged to ${fundingLabel}`,
    receiptNewEarned: (ratePct) => `New JEKash Earned (${ratePct.toFixed(1)}%)`,
    complianceSplitTag: 'Split at checkout · No external refund · No overnight FX',
    setApplePayTitle: 'Set JEK Card as Default in Apple Pay',
    setApplePaySub: 'Drag JEK Card to front in iOS Wallet to earn 0.5%–3.3% automatically',
    applePayConfirmedTitle: 'Default in Apple Pay ✓',
    applePayConfirmedSub: 'JEK Platinum JCB •••• 0094 active in iOS Wallet',
    setAction: 'Set',
    doneAction: 'Done',

    dropCaptionHkd: (merchantShort) => `JEKash added · ${merchantShort}`,
    dropCaptionJpy: (merchantShort, hkdEq) => `≈ ${hkdEq} · ${merchantShort}`,
    tapToContinue: 'TAP ANYWHERE TO CONTINUE',

    rideEyebrow: 'JEK Ride · Hong Kong',
    rideEta: '3 min away',
    rideTitle: 'HK Taxi · Express Hail',
    rideSub: 'Pay with JEK Platinum JCB · Earn 1.5% instant JEKash',
    ridePickup: 'IFC Mall · Central',
    ridePickupSub: 'Pickup · Harbour View St',
    rideDropoff: 'Hong Kong Station · Airport Express',
    rideDropoffSub: 'Est. fare HK$62.00 · +HK$0.93 JEKash',
    rideAutoOn: (pool) => `Priority Auto-Apply ON (${pool} ready)`,
    rideAutoOff: 'Priority Auto-Apply is Off',
    rideCompleteCta: 'Complete HK Taxi Ride · HK$62.00',
    ridePlaceholderTitle: 'Ride Module (Placeholder)',
    ridePlaceholderBody:
      'This prototype focuses on the Wallet & Me modules. Every JEK Ride routes through your JEK Platinum JCB smart card so commuter spend compounds directly into Unified JEKash.',

    accountName: 'Alex Chan',
    accountVerifiedBadge: 'JEK Platinum · KYC Verified',
    savedThisMonthLabel: 'Saved This Month',
    offsetsCount: (count) => `${count} ${count === 1 ? 'offset' : 'offsets'}`,
    totalCardSpendLabel: 'Total Card Spend',
    poolAvailableTiny: (pool) => `JEKash Pool ${pool}`,
    perCardBreakdownTitle: 'Spend by Funding Source',
    jekashOffsetLegend: 'JEKash Offset',
    allTransactionsTitle: 'All Transactions',
    ledgerFilters: {
      all: 'All',
      hsbc: 'HSBC **9485',
      mc: 'MC **9405',
      offsets: 'Offsets',
    },
    ledgerEmptyHint: 'No matching transactions in this filter.',
    redemptionPaymentsEyebrow: 'REDEMPTION & PAYMENTS',
    priorityAutoApplyTitle: 'Priority Auto-Apply JEKash',
    priorityAutoApplySub: 'Auto-apply JEKash before charging funding card',
    thresholdShortAll: 'All',
    applePayCardTitle: 'Apple Pay Default Card',
    applePayActiveSub: 'JEK •••• 0094 set in iOS Wallet',
    applePayGuidanceSub: 'Drag JEK Card to front in iOS Wallet to set default',
    applePaySetDefaultPill: 'Set Default',
    applePayDefaultCheckPill: 'Default ✓',
    termsAccordionTitle: 'Terms & Settlement Rules (Clause 5.3 / 5.4)',
    clause53Lead: 'Clause 5.3 (Closed-Loop Loyalty Credit):',
    clause53Body:
      'JEKash is a promotional loyalty credit redeemable exclusively as a JEK Card spend offset (min HK$1.00). Non-withdrawable and non-transferable.',
    clause54Lead: 'Clause 5.4 (0% FX Auto-Pooling):',
    clause54Body:
      'Accrued across 20+ supported currencies in original spend currency and auto-pooled seamlessly into HKD at 0% FX (matching currency draws first).',
    authRuleLead: 'At-Checkout Split & Clearing:',
    authRuleBody:
      'JEKash splits automatically at checkout authorization (zero external bank refunds, zero overnight FX). Pre-Auth holds are never split; refunds automatically re-credit applied JEKash.',

    simBadge: 'Live Pitch Console',
    simTitle: 'Live Demo Simulator',
    simExpandBtn: 'Show Demo Simulator',
    goldenPathTitle: '5-Step Golden Path',
    goldenSteps: [
      'Inspect Card Credentials & Pool (HK$59.04)',
      'Simulate Pacific Coffee (+HK$1.44 → HK$60.48)',
      'Activate Auto-Apply / Next Spend (HK$60.48)',
      'Simulate HK Taxi → Checkout Split (-HK$60.48)',
      'Verify <HK$1 Goal Bar & Apple Pay / JP Earn',
    ],
    simSectionTitle: 'Simulate Card Events',
    simCoffeeTitle: 'Simulate HK Spend · Pacific Coffee',
    simCoffeeSub: 'HK$48.00 · +HK$1.44 (3.0%)',
    simTaxiTitle: 'Simulate Next Spend · HK Taxi',
    simTaxiSub: 'HK$62.00 · +HK$0.93 (1.5%)',
    simTokyoTitle: 'Simulate JP Spend · 7-Eleven Tokyo',
    simTokyoSub: '¥1,500 (≈HK$76.88) · +¥30 JPY (2.0%)',
    replayHookBtn: 'Replay <1s Hook',
    resetDemoBtn: 'Reset Demo',
    openLabMobileBtn: 'Open Component Lab',
    telemetryTitle: 'Live Telemetry',
    telemetryPool: (amt) => `Pool ${amt}`,
    telemetryAutoOffset: 'Auto-Apply:',
    telemetrySaved: 'Saved:',
    telemetryFunding: 'Funding:',
    onWord: 'ON',
    offWord: 'OFF',

    labBadge: 'Isolated Motion Workbench',
    labTitle: 'Component Lab',
    labSourceLabel: 'Source:',
    labTabs: {
      glare: 'Card Parallax & Glare',
      stack: 'Wallet Card Stack',
      drop: 'JEKash <1s Drop Hook',
    },
    labStageTag: 'Isolated Preview · 393pt Scale',
    labTriggerGlare: 'Trigger Glare Sweep',
    labApplePayDefault: 'Apple Pay: Default',
    labApplePayStandard: 'Apple Pay: Standard',
    labGlareHint:
      'Move pointer or drag directly over card to test 3D tilt, inner chip parallax & specular bar',
    labStackHint:
      'Tap peeking rear edges, drag horizontally, or press Switch Card · inherits live Tab 01 glare config',
    labDropIdleHint: 'Tap stage or Replay below',
    labReplayHkd: 'Replay HK$1.44',
    labReplayJpy: 'Replay ¥30 JPY',
    labAutoLoop: (on) => `Auto-Loop: ${on ? 'ON' : 'OFF'}`,
    labTuningEyebrow: 'Live Parameter Tuning',
    labResetSingle: 'Reset',
    labCopyJson: 'Copy Config JSON',
    labCopiedJson: 'Copied Config JSON',
    labResetAll: 'Reset All 3 Modules to Defaults',
    labLiveSyncLead: 'Live App Sync:',
    labLiveSyncBody: 'Any slider adjustments persist immediately when you switch back to Full App.',
    labSliders: {
      maxTilt: 'Max Tilt',
      parallaxDepth: 'Parallax Depth',
      glareOpacity: 'Glare Opacity',
      glareAngle: 'Glare Angle',
      glareVelocity: 'Glare Velocity Mult',
      springStiffness: 'Spring Stiffness',
      springDamping: 'Spring Damping',
      peekOffsetY: 'Peek Offset Y',
      scaleStep: 'Scale Step',
      exitLiftY: 'Exit Lift Y',
      swipeThreshold: 'Swipe Threshold',
      dropDistance: 'Drop Distance',
      startRotate: 'Start Rotate',
      midRotate: 'Mid Rotate',
      dropDuration: 'Drop Duration',
      totalDuration: 'Total Duration (<1s)',
      boxContour: 'Box Contour Opacity',
      glowIntensity: 'Glow Intensity',
      scrimOpacity: 'Scrim Opacity',
      boxRecoil: 'Box Recoil',
    },
  },

  'zh-HK': {
    modeFullApp: '完整原型',
    modeLab: '動效實驗室',
    langEn: 'EN',
    langZh: '繁中',

    headerWallet: 'JEK 錢包',
    headerRide: 'JEK 搭乘',
    headerMe: '我與總賬',
    tabRide: '搭乘',
    tabWallet: '錢包',
    tabMe: '我',
    demoPill: '演示',
    notificationsAria: '通知中心',
    demoResetNotice: '已重置演示 · 統一結餘 HK$59.04',
    infoPoolSummary: (pool, autoOn) => `可用結餘 ${pool} · 優先自動抵銷：${autoOn ? '開啟' : '關閉'}`,

    switchCard: '切換卡片',
    applePayDefaultTag: ' · 預設',
    fundingBadgeOnJek: (shortLabel) => `扣款：${shortLabel}`,
    linkedFundingTag: '已綁定資金來源',
    activeFundingPill: '首選資金來源 ✓',
    setPrimaryFundingBtn: '設為首選',
    fundingShortLabels: {
      'hsbc-visa': 'HSBC **9485',
      'mc-usd': 'MC **9405',
    },
    fundingFullLabels: {
      'hsbc-visa': 'HSBC Visa **9485',
      'mc-usd': 'Mastercard **9405',
    },
    cardSubtitles: {
      'jek-platinum': '智能路由主卡',
      'hsbc-visa': '港元 · 資金來源卡',
      'mc-usd': '美元 · 外幣資金來源',
    },
    credCardNumberLabel: '卡號',
    credExpiryLabel: '有效期',
    credCvvLabel: 'CVV',
    credCopyBtn: '複製卡號',
    credCopiedBtn: '已複製 ✓',
    credRevealAria: '顯示完整卡號及 CVV',
    credHideAria: '隱藏卡號及 CVV',
    credTokenizedTitle: '已代碼化資金來源',
    credTokenizedSub: '不儲存銀行原卡號及安全碼',

    fundingSummaryEyebrow: '已綁定資金來源卡',
    backToJekCard: '返回 JEK 主卡',
    monthlyRoutedSpend: '本月經此卡扣款',
    jekashEarnedViaCard: '經此卡累計賺取',
    fundingAutoApplyNote: '使用 JEK 卡簽賬時，系統自動優先抵銷 JEKash，餘額方從此卡扣款。',

    unifiedJEKash: '統一 JEKash 結餘',
    pooledSummaryPill: '3 幣種合併 · 0% 合併費',
    autoApplyToggleLabel: '優先自動抵銷',
    applyNextSpendBtn: '僅用於下一筆',
    applyNextSpendArmedBtn: '已就緒 · 下一筆 ✓',
    activateNextSpendCta: (amt) => `啟用下筆即時抵銷 · ${amt}`,
    statusBothOff: '結賬時自動抵銷 JEKash · 餘額由資金卡補差',
    statusNextArmed: (amt) => `下一筆已就緒 · 結賬立減最高 ${amt}`,
    statusAutoActive: (amt) => `優先自動抵銷生效中 · 下次拍卡立省 ${amt}`,
    autoOffsetOff: '優先自動抵銷：關閉',
    autoOffsetAll: '自動抵銷：所有簽賬',
    autoOffsetMin: (threshold) => `自動抵銷：滿 HK$${threshold}`,
    fxZeroPill: '0% 匯差',
    belowMinUnlock: (needed) => `再累積 ${needed} 即解鎖下次結賬抵銷`,

    recentActivity: 'JEK 卡近期簽賬',
    filteredActivityTitle: (shortCard) => `${shortCard} 簽賬紀錄`,
    seeAllLedger: '全部總賬',
    spendsCount: (count) => `${count} 筆`,
    preAuthPendingHint: '預授權凍結中 · 不作即時拆分抵銷',
    refundRecreditedHint: '已退款 · JEKash 已自動退回',
    jekashSplitBadge: (amt) => `JEKash -${amt}`,
    netPaidInline: (amt) => `實付 ${amt}`,
    viaFundingTag: (shortCard) => `經 ${shortCard}`,
    statusLabels: {
      posted: '已結算',
      authorized: '已授權',
      'pre-auth': '預授權',
      refunded: '已退款',
    },
    autoSaveToastTitle: (saved, net) => `付款當下立省 ${saved} · 實付 ${net}`,
    autoSaveToastSub: (merchant) => `${merchant} · 結賬即時拆分 · 銀行卡僅扣差額`,
    merchants: {
      citysuper: { name: "City'super", location: 'IFC', short: "City'super" },
      cathay: { name: '國泰航空', location: '香港', short: '國泰航空' },
      lawson: { name: '羅森', location: '澀谷', short: '澀谷羅森' },
      'hotel-preauth': { name: '東京酒店預授權', location: '東京', short: '東京酒店' },
      'taxi-central': { name: '香港的士', location: '中環', short: '香港的士' },
      'appstore-refund': { name: '退款 · App Store', location: '香港', short: 'App Store' },
      coffee: { name: '太平洋咖啡', location: '中環', short: '太平洋咖啡' },
      'taxi-ride': { name: '香港的士', location: 'JEK Ride', short: '香港的士' },
      'seven-eleven': { name: '7-Eleven', location: '東京新宿', short: '東京 7-Eleven' },
    },
    timeLabels: {
      'just-now': '剛剛',
      yesterday: '昨日',
      '2d': '2日前',
      '4d-fx': '4日前 · 0% 匯差',
      '5d': '5日前',
      '6d': '6日前',
      '7d': '7日前',
    },

    poolSheetTitle: '多幣種自動合併明細',
    poolSheetSub: '支援 20+ 種貨幣無縫自動合併 · 0% 合併費',
    spendablePoolNow: '現時可用抵銷結餘',
    zeroFxBadge: '0% 合併費',
    autoPoolRuleNote:
      '結賬當下自動優先扣減同幣種餘額，其餘外幣 JEKash 以 0% 匯差合併至港元抵銷，資金來源卡僅需支付差額。',
    currencyNames: {
      HKD: '港元（HKD）',
      JPY: '日圓（JPY）',
      USD: '美元（USD）',
    },
    currencyNotes: {
      HKD: '基本結算貨幣 · 1:1',
      JPY: '100 日圓 = HK$5.125 · 0% 匯差',
      USD: '1 美元 = HK$7.80 · 0% 匯差',
    },
    clause53Footnote:
      '推廣獎賞積分，僅限於 JEK Card 結賬即時拆分抵銷，不可提現、無需外部退款（條款 5.3）。',

    activationEyebrow: '結賬智能拆分抵銷',
    activationTitle: (amt) => `下筆消費即時抵銷 ${amt}`,
    activationPoolSummaryLabel: '可即時合併抵銷結餘',
    activationPoolFeeTag: '0% 合併費',
    activationExplanation: (fundingLabel) =>
      `結賬時系統自動優先扣減 JEKash，資金來源卡（${fundingLabel}）只需支付差額。免切換資金來源、無需事後退款。`,
    activationPrimaryCta: '開啟優先自動抵銷 JEKash',
    activationSecondaryCta: '僅用於下一筆消費',
    thresholdLabel: '自動抵銷門檻',
    thresholdAll: '所有簽賬',
    thresholdTen: '滿 HK$10',
    thresholdFifty: '滿 HK$50',

    savingsEyebrow: '結賬即時立省憑證',
    savingsHeadline: (amt) => `付款當下立省 ${amt}`,
    savingsSub: (fundingLabel) => `已自動與 ${fundingLabel} 拆分付款`,
    receiptJekashApplied: (count) => `已抵銷 JEKash（${count} 種貨幣 · 0% 合併費）`,
    receiptChargedToBank: (fundingLabel) => `${fundingLabel} 實扣差額`,
    receiptNewEarned: (ratePct) => `本筆新賺取 JEKash（${ratePct.toFixed(1)}%）`,
    complianceSplitTag: '結賬即時拆分扣款 · 無需外部退款 · 無隔夜匯率風險',
    setApplePayTitle: '將 JEK Card 設為 Apple Pay 預設卡',
    setApplePaySub: '於 iOS「銀包」將 JEK 卡拉至最前，每次拍卡自動賺取 0.5%–3.3%',
    applePayConfirmedTitle: '已設為 Apple Pay 預設卡 ✓',
    applePayConfirmedSub: 'JEK Platinum JCB •••• 0094 已於 iOS 銀包啟用',
    setAction: '設定',
    doneAction: '完成',

    dropCaptionHkd: (merchantShort) => `JEKash 已入賬 · ${merchantShort}`,
    dropCaptionJpy: (merchantShort, hkdEq) => `JEKash 已入賬 · ${merchantShort}（≈ ${hkdEq}）`,
    tapToContinue: '輕觸任意位置繼續',

    rideEyebrow: 'JEK 搭乘 · 香港的士',
    rideEta: '約 3 分鐘到達',
    rideTitle: '香港的士 · 即時召喚',
    rideSub: '以 JEK Platinum JCB 付款 · 賺取 1.5% 即時 JEKash',
    ridePickup: '中環國際金融中心商場（IFC）',
    ridePickupSub: '上車點 · 港景街',
    rideDropoff: '香港站 · 機場快綫',
    rideDropoffSub: '預算車資 HK$62.00 · 賺取 +HK$0.93 JEKash',
    rideAutoOn: (pool) => `優先自動抵銷已開啟（現有 ${pool} 可抵銷）`,
    rideAutoOff: '優先自動抵銷：關閉',
    rideCompleteCta: '完成香港的士行程 · HK$62.00',
    ridePlaceholderTitle: 'JEK 搭乘（佔位模組）',
    ridePlaceholderBody:
      '本次原型重點展示「錢包」與「我」模組。每程 JEK 搭乘均自動經 JEK Platinum JCB 智能主卡扣數，將通勤簽賬即時累積至統一 JEKash 結餘。',

    accountName: 'Alex Chan',
    accountVerifiedBadge: 'JEK Platinum · 已完成 KYC 認證',
    savedThisMonthLabel: '本月累計節省',
    offsetsCount: (count) => `已抵銷 ${count} 筆`,
    totalCardSpendLabel: '全卡本月總消費',
    poolAvailableTiny: (pool) => `JEKash 結餘 ${pool}`,
    perCardBreakdownTitle: '按卡片細分消費',
    jekashOffsetLegend: 'JEKash 抵銷',
    allTransactionsTitle: '完整消費總賬',
    ledgerFilters: {
      all: '全部',
      hsbc: 'HSBC **9485',
      mc: 'MC **9405',
      offsets: '已抵銷',
    },
    ledgerEmptyHint: '此篩選條件下暫無交易紀錄。',
    redemptionPaymentsEyebrow: '抵銷與付款偏好',
    priorityAutoApplyTitle: '優先自動抵銷 JEKash',
    priorityAutoApplySub: '拍卡時自動優先抵銷 JEKash，餘額由資金卡扣款',
    thresholdShortAll: '全部',
    applePayCardTitle: 'Apple Pay 預設付款卡',
    applePayActiveSub: 'JEK •••• 0094 已於 iOS 銀包啟用',
    applePayGuidanceSub: '於 iOS「銀包」將 JEK 卡拉至最前即可設為預設',
    applePaySetDefaultPill: '設為預設',
    applePayDefaultCheckPill: '已設預設 ✓',
    termsAccordionTitle: '條款與結算規則（條款 5.3 / 5.4）',
    clause53Lead: '條款 5.3（閉環推廣獎賞積分）：',
    clause53Body:
      'JEKash 為推廣獎賞積分，僅限於即時抵銷 JEK Card 消費（最低 HK$1.00），不可提現或轉讓。',
    clause54Lead: '條款 5.4（20+ 幣種 0% 匯差自動合併）：',
    clause54Body:
      '支援 20+ 種貨幣按原幣種入賬，抵銷時自動以 0% 匯差無縫合併至港元使用（外幣消費自動優先扣減同幣種餘額）。',
    authRuleLead: '結賬即時拆分與結算規則：',
    authRuleBody:
      'JEKash 於付款授權當下自動拆分扣減，銀行卡只扣餘額（零外部退款、零隔夜匯率風險）。「預授權」按金不會觸發拆分；如遇「已退款」，已用之 JEKash 將自動退回。',

    simBadge: '現場簡報控制台',
    simTitle: '即時互動模擬器',
    simExpandBtn: '展開模擬器',
    goldenPathTitle: '5 步核心體驗路線',
    goldenSteps: [
      '查看卡號與多幣種結餘（HK$59.04）',
      '模擬太平洋咖啡（+HK$1.44 → HK$60.48）',
      '啟用優先自動抵銷／僅用於下一筆',
      '模擬香港的士 → 結賬即時立省 HK$60.48',
      '體驗 <HK$1 進度條與 Apple Pay／旅日入賬',
    ],
    simSectionTitle: '模擬簽賬與事件',
    simCoffeeTitle: '模擬香港簽賬 · 太平洋咖啡',
    simCoffeeSub: 'HK$48.00 · +HK$1.44（3.0%）',
    simTaxiTitle: '模擬下一筆簽賬 · 香港的士',
    simTaxiSub: 'HK$62.00 · +HK$0.93（1.5%）',
    simTokyoTitle: '模擬日本簽賬 · 東京 7-Eleven',
    simTokyoSub: '¥1,500（≈HK$76.88）· +¥30 JPY（2.0%）',
    replayHookBtn: '重播 <1s 入賬動效',
    resetDemoBtn: '重置演示',
    openLabMobileBtn: '打開動效實驗室',
    telemetryTitle: '即時狀態遙測',
    telemetryPool: (amt) => `可用 ${amt}`,
    telemetryAutoOffset: '自動抵銷：',
    telemetrySaved: '本月節省：',
    telemetryFunding: '首選扣款：',
    onWord: '開啟',
    offWord: '關閉',

    labBadge: '獨立動效調試工作台',
    labTitle: '動效實驗室',
    labSourceLabel: '模組路徑：',
    labTabs: {
      glare: '卡片視差與金屬反光',
      stack: '卡片堆疊與切換',
      drop: 'JEKash <1s 入賬動效',
    },
    labStageTag: '獨立預覽 · 393pt 真機比例',
    labTriggerGlare: '觸發金屬反光掃描',
    labApplePayDefault: 'Apple Pay：預設',
    labApplePayStandard: 'Apple Pay：標準',
    labGlareHint: '於卡面上移動指標或拖曳，即時測試 3D 傾斜、晶片視差與金屬反光帶',
    labStackHint: '輕觸露出的後排卡邊、左右掃動或按「切換卡片」· 即時同步實驗室 01 反光參數',
    labDropIdleHint: '輕觸預覽區或按下方重播',
    labReplayHkd: '重播 +HK$1.44',
    labReplayJpy: '重播 +¥30 JPY',
    labAutoLoop: (on) => `自動循環：${on ? '開' : '關'}`,
    labTuningEyebrow: '即時參數微調',
    labResetSingle: '還原預設',
    labCopyJson: '複製參數 JSON',
    labCopiedJson: '已複製參數 JSON',
    labResetAll: '全部 3 個模組還原預設',
    labLiveSyncLead: '即時同步完整原型：',
    labLiveSyncBody: '微調後的參數會直接套用，切回「完整原型」即可立即體驗。',
    labSliders: {
      maxTilt: '最大傾斜角度',
      parallaxDepth: '內層視差深度',
      glareOpacity: '反光透明度',
      glareAngle: '反光帶角度',
      glareVelocity: '反光移動倍率',
      springStiffness: '彈簧剛度 (Stiffness)',
      springDamping: '彈簧阻尼 (Damping)',
      peekOffsetY: '露出間距 (Peek Y)',
      scaleStep: '層級縮放差',
      exitLiftY: '切換抬升位移',
      swipeThreshold: '滑動切換閾值',
      dropDistance: '墜落距離',
      startRotate: '起始旋轉角度',
      midRotate: '中段翻轉角度',
      dropDuration: '墜落時長',
      totalDuration: '總時長 (<1秒)',
      boxContour: '收納盒輪廓亮度',
      glowIntensity: '盒口微光強度',
      scrimOpacity: '黑幕遮罩濃度',
      boxRecoil: '收納盒微震幅度',
    },
  },
};
