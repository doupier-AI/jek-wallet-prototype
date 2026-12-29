import type { CurrencyCode, CurrencyPockets, DrawBreakdown } from '../types';

export const FX_RATES: Record<CurrencyCode, number> = {
  HKD: 1,
  JPY: 0.05125, // 100 JPY = HK$5.125 -> ¥480 = HK$24.60 exact
  USD: 7.8, // 1 USD = HK$7.80 -> US$2.10 = HK$16.38 exact
};

export const MIN_OFFSET_HKD = 1.0;

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function jpyToHkd(jpy: number): number {
  return round2(jpy * FX_RATES.JPY);
}

export function usdToHkd(usd: number): number {
  return round2(usd * FX_RATES.USD);
}

/**
 * Zero-configuration unified spendable balance:
 * All foreign JEKash balances auto-pool seamlessly into HKD at 0% FX.
 */
export function computeSpendableHkd(pockets: CurrencyPockets): number {
  return round2(round2(pockets.HKD) + jpyToHkd(pockets.JPY) + usdToHkd(pockets.USD));
}

export function formatHkd(amount: number, showDecimals = true): string {
  const val = round2(Math.max(0, amount));
  if (!showDecimals && Math.abs(val - Math.round(val)) < 0.001) {
    return `HK$${Math.round(val).toLocaleString('en-HK')}`;
  }
  return `HK$${val.toLocaleString('en-HK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatOrigAmount(currency: CurrencyCode, amount: number): string {
  if (currency === 'JPY') {
    return `¥${Math.round(amount).toLocaleString('en-US')}`;
  }
  if (currency === 'USD') {
    return `US$${round2(amount).toFixed(2)}`;
  }
  return formatHkd(amount);
}

export function formatEarnLabel(currency: CurrencyCode, amount: number, ratePct?: number): string {
  const base =
    currency === 'JPY'
      ? `+¥${Math.round(amount).toLocaleString('en-US')} JPY`
      : currency === 'USD'
        ? `+US$${round2(amount).toFixed(2)} USD`
        : `+${formatHkd(amount)}`;
  return ratePct !== undefined ? `${base} (${ratePct.toFixed(1)}%)` : base;
}

/**
 * Deterministic zero-configuration cross-currency offset draw engine.
 * Same-currency spend automatically draws matching pocket first, then auto-pools remaining
 * pockets seamlessly at 0% FX (default HKD spend priority: HKD -> JPY -> USD).
 */
export function planCrossCurrencyDraw(
  pockets: CurrencyPockets,
  requestedHkd: number,
  preferredCurrency: CurrencyCode = 'HKD'
): DrawBreakdown {
  const maxSpendable = computeSpendableHkd(pockets);
  const target = round2(Math.min(Math.max(0, requestedHkd), maxSpendable));
  let remaining = target;

  const order: CurrencyCode[] =
    preferredCurrency === 'JPY'
      ? ['JPY', 'HKD', 'USD']
      : preferredCurrency === 'USD'
        ? ['USD', 'HKD', 'JPY']
        : ['HKD', 'JPY', 'USD'];

  let hkdUsed = 0;
  let jpyUsed = 0;
  let jpyHkdUsed = 0;
  let usdUsed = 0;
  let usdHkdUsed = 0;

  for (const code of order) {
    if (remaining <= 0.001) break;

    if (code === 'HKD' && pockets.HKD > 0) {
      hkdUsed = round2(Math.min(pockets.HKD, remaining));
      remaining = round2(Math.max(0, remaining - hkdUsed));
    } else if (code === 'JPY' && pockets.JPY > 0) {
      const maxJpyHkd = jpyToHkd(pockets.JPY);
      if (remaining >= maxJpyHkd - 0.001) {
        jpyUsed = pockets.JPY;
        jpyHkdUsed = maxJpyHkd;
      } else {
        const exactJpy = Math.round(remaining / FX_RATES.JPY);
        jpyUsed = Math.min(pockets.JPY, Math.max(0, exactJpy));
        jpyHkdUsed = round2(Math.min(remaining, jpyUsed * FX_RATES.JPY));
      }
      remaining = round2(Math.max(0, remaining - jpyHkdUsed));
    } else if (code === 'USD' && pockets.USD > 0) {
      const maxUsdHkd = usdToHkd(pockets.USD);
      if (remaining >= maxUsdHkd - 0.001) {
        usdUsed = pockets.USD;
        usdHkdUsed = maxUsdHkd;
      } else {
        usdHkdUsed = remaining;
        usdUsed = Math.min(pockets.USD, round2(remaining / FX_RATES.USD));
      }
      remaining = round2(Math.max(0, remaining - usdHkdUsed));
    }
  }

  const nextPockets: CurrencyPockets = {
    HKD: round2(Math.max(0, pockets.HKD - hkdUsed)),
    JPY: Math.max(0, Math.round(pockets.JPY - jpyUsed)),
    USD: round2(Math.max(0, pockets.USD - usdUsed)),
  };

  const totalHkd = round2(hkdUsed + jpyHkdUsed + usdHkdUsed);
  const remainingSpendableHkd = computeSpendableHkd(nextPockets);

  return {
    totalHkd,
    hkdUsed,
    jpyUsed,
    jpyHkdUsed,
    usdUsed,
    usdHkdUsed,
    nextPockets,
    remainingSpendableHkd,
  };
}

export function formatBreakdownSummary(draw: DrawBreakdown): string {
  const parts: string[] = [];
  if (draw.hkdUsed > 0) {
    parts.push(`${formatHkd(draw.hkdUsed)} HKD`);
  }
  if (draw.jpyUsed > 0) {
    parts.push(`¥${draw.jpyUsed.toLocaleString('en-US')} JPY (${formatHkd(draw.jpyHkdUsed)})`);
  }
  if (draw.usdUsed > 0) {
    parts.push(`US$${draw.usdUsed.toFixed(2)} USD (${formatHkd(draw.usdHkdUsed)})`);
  }
  return parts.join(' + ');
}
