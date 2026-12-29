import React from 'react';
import { motion } from 'framer-motion';
import { Car, Clock, MapPin, Navigation, Zap } from 'lucide-react';
import { formatHkd } from '../utils/currency';
import { useI18n } from '../i18n/I18nContext';

interface RideScreenProps {
  autoOffsetEnabled: boolean;
  applyNextSpendArmed: boolean;
  spendableHkd: number;
  onSimulateTaxiRide: () => void;
}

export const RideScreen: React.FC<RideScreenProps> = ({
  autoOffsetEnabled,
  applyNextSpendArmed,
  spendableHkd,
  onSimulateTaxiRide,
}) => {
  const { t } = useI18n();
  const isCheckoutArmed = autoOffsetEnabled || applyNextSpendArmed;
  return (
    <div className="flex flex-col gap-3.5 px-4 pb-28">
      <div className="basalt-card relative overflow-hidden rounded-[26px] p-5">
        <div
          className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(200,255,46,0.12) 0%, rgba(200,255,46,0) 72%)',
          }}
        />
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C8FF2E]">
            {t.rideEyebrow}
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-white/[0.09] bg-white/[0.04] px-2.5 py-0.5 font-mono text-[9.5px] text-[#A5AEA1]">
            <Clock className="h-2.5 w-2.5 text-[#C8FF2E]" />
            {t.rideEta}
          </span>
        </div>

        <h2 className="mt-2 font-display text-[20px] font-bold tracking-[-0.025em] text-[#F5F8F3]">
          {t.rideTitle}
        </h2>
        <p className="mt-0.5 text-[12px] text-[#8B9387]">{t.rideSub}</p>

        <div className="mt-4 flex flex-col gap-2.5 rounded-[18px] border border-white/[0.07] bg-[#0B0D0A] p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C8FF2E]/15 text-[#C8FF2E]">
              <Navigation className="h-3 w-3" />
            </span>
            <div>
              <div className="text-[12px] font-semibold text-[#F2F5F0]">{t.ridePickup}</div>
              <div className="text-[10px] text-[#7A8277]">{t.ridePickupSub}</div>
            </div>
          </div>
          <div className="ml-3 h-3 border-l border-dashed border-white/20" />
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[#DCE2D8]">
              <MapPin className="h-3 w-3" />
            </span>
            <div>
              <div className="text-[12px] font-semibold text-[#F2F5F0]">{t.rideDropoff}</div>
              <div className="text-[10px] text-[#7A8277]">{t.rideDropoffSub}</div>
            </div>
          </div>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-2 rounded-[14px] border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5 text-[11px] tabular-nums">
          <span className="flex items-center gap-1.5 text-[#B6BDB2]">
            <Zap
              className={`h-3.5 w-3.5 shrink-0 ${
                isCheckoutArmed ? 'fill-[#C8FF2E] text-[#C8FF2E]' : 'text-[#6E766B]'
              }`}
            />
            {isCheckoutArmed ? t.rideAutoOn(formatHkd(spendableHkd)) : t.rideAutoOff}
          </span>
          <span className="shrink-0 whitespace-nowrap font-mono text-[10.5px] font-semibold text-[#C8FF2E]">
            1.5% JEKash
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onSimulateTaxiRide}
          className="mt-4 flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#C8FF2E] font-display text-[13.5px] font-extrabold text-[#090C06] shadow-[0_6px_20px_rgba(200,255,46,0.26)] hover:bg-[#D2FF54]"
        >
          <Car className="h-4 w-4" />
          <span>{t.rideCompleteCta}</span>
        </motion.button>
      </div>

      <div className="basalt-card-soft rounded-[22px] p-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#848C80]">
          {t.ridePlaceholderTitle}
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-[#A5AEA1]">
          {t.ridePlaceholderBody}
        </p>
      </div>
    </div>
  );
};
