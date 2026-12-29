import type { MerchantKey, TimeKey } from './i18n/translations';

export type CurrencyCode = 'HKD' | 'JPY' | 'USD';

export type TabKey = 'ride' | 'wallet' | 'me';

export type AutoOffsetThreshold = 0 | 10 | 50;

export type FundingSourceId = 'hsbc-visa' | 'mc-usd';

export type CardFinish = 'jek-platinum' | 'hsbc-visa' | 'mc-usd';

export type TxStatus = 'posted' | 'authorized' | 'pre-auth' | 'refunded';

export interface CurrencyPockets {
  HKD: number; // exact HKD to 2 decimals
  JPY: number; // integer JPY
  USD: number; // exact USD to 2 decimals
}

export interface DrawBreakdown {
  totalHkd: number;
  hkdUsed: number;
  jpyUsed: number;
  jpyHkdUsed: number;
  usdUsed: number;
  usdHkdUsed: number;
  nextPockets: CurrencyPockets;
  remainingSpendableHkd: number;
}

export type MerchantIconKind =
  | 'coffee'
  | 'bag'
  | 'store'
  | 'car'
  | 'convenience'
  | 'plane'
  | 'hotel'
  | 'refund';

export interface Transaction {
  id: string;
  merchantKey: MerchantKey;
  merchant: string;
  location: string;
  timeKey: TimeKey;
  timeLabel: string;
  currency: CurrencyCode;
  amountOrig: number;
  amountHkd: number;
  earnCurrency: CurrencyCode;
  earnOrig: number;
  earnHkd: number;
  ratePct: number;
  icon: MerchantIconKind;
  status: TxStatus;
  fundingSourceId: FundingSourceId;
  offsetHkd: number;
  offsetMode?: 'auto' | 'next-spend';
  offsetBreakdown?: string;
  isRefund?: boolean;
}

export interface JekCardItem {
  id: string;
  kind: 'smart' | 'funding';
  fundingId?: FundingSourceId;
  name: string;
  tier: string;
  subtitle: string;
  numberLabel: string;
  maskedPan: string;
  fullPan?: string;
  holderName: string;
  expiry: string;
  cvv?: string;
  currency: CurrencyCode;
  network: 'JCB' | 'VISA' | 'MASTERCARD';
  finish: CardFinish;
  applePay: boolean;
}

export interface DropHookPayload {
  id: number;
  displayAmount: string;
  caption: string;
  merchantKey?: MerchantKey;
  hkdEq?: string;
  currency: CurrencyCode;
}

export interface AutoSaveToast {
  id: number;
  savedHkd: number;
  netPaidHkd: number;
  merchantKey: MerchantKey;
  merchant: string;
}

export interface CheckoutReceipt {
  id: number;
  merchantKey: MerchantKey;
  merchant: string;
  location: string;
  grossHkd: number;
  jekashAppliedHkd: number;
  bankChargedHkd: number;
  fundingSourceId: FundingSourceId;
  currenciesUsedCount: number;
  breakdownSummary: string;
  earnCurrency: CurrencyCode;
  earnOrig: number;
  ratePct: number;
  mode: 'auto' | 'next-spend';
}

export interface GoldenPathProgress {
  inspectedPool: boolean;
  simulatedCoffee: boolean;
  armedCheckoutOffset: boolean;
  triggeredCheckoutSplit: boolean;
  enabledApplePayOrBonus: boolean;
}
