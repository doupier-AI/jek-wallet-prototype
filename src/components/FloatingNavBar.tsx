import React from 'react';
import { motion } from 'framer-motion';
import { Car, User, Wallet, type LucideIcon } from 'lucide-react';
import type { TabKey } from '../types';
import { useI18n } from '../i18n/I18nContext';

interface FloatingNavBarProps {
  activeTab: TabKey;
  onChangeTab: (tab: TabKey) => void;
}

const TABS: { key: TabKey; Icon: LucideIcon }[] = [
  { key: 'ride', Icon: Car },
  { key: 'wallet', Icon: Wallet },
  { key: 'me', Icon: User },
];

/**
 * Exact Onyx-Trellis Floating Dark Pill Bottom Navigation Bar (strictly 3 tabs).
 * Active tab expands into electric acid-lime pill (#C8FF2E) with onyx icon + bold label.
 */
export const FloatingNavBar: React.FC<FloatingNavBarProps> = ({ activeTab, onChangeTab }) => {
  const { t } = useI18n();
  const labelFor = (key: TabKey) =>
    key === 'ride' ? t.tabRide : key === 'wallet' ? t.tabWallet : t.tabMe;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[18px] z-30 flex justify-center">
      <nav
        aria-label="Primary Navigation"
        className="pointer-events-auto flex h-[58px] items-center gap-2 rounded-full border border-white/[0.11] bg-[#191C18]/92 px-2 shadow-[0_16px_36px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-[22px]"
      >
        {TABS.map(({ key, Icon }) => {
          const isActive = activeTab === key;
          const label = labelFor(key);
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChangeTab(key)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={label}
              className={`relative flex h-[46px] items-center justify-center whitespace-nowrap rounded-full transition-colors focus:outline-none ${
                isActive ? 'px-5 text-[#090C06]' : 'w-12 text-[#EEF2EB] hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeNavPill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#C8FF2E] shadow-[0_4px_18px_rgba(200,255,46,0.28)]"
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.2 : 1.8} />
                {isActive && (
                  <span className="font-display text-[13.5px] font-bold tracking-[-0.015em] text-[#090C06]">
                    {label}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
