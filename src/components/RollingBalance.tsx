import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface RollingBalanceProps {
  value: number;
  prefix?: string;
  className?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Rolling odometer balance inspired by Stringers `wallet-stack-card-peek` digit reels.
 * Spring response ~0.44, damping ~0.86, staggered per digit.
 */
export const RollingBalance: React.FC<RollingBalanceProps> = ({
  value,
  prefix = 'HK$',
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const formatted = Math.max(0, value).toLocaleString('en-HK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (prefersReduced) {
    return (
      <span className={`inline-flex items-baseline tabular-nums ${className}`}>
        <span>{prefix}</span>
        <span>{formatted}</span>
      </span>
    );
  }

  const chars = formatted.split('');
  let digitOrder = 0;

  return (
    <span
      className={`inline-flex items-baseline tabular-nums select-none ${className}`}
      aria-label={`${prefix}${formatted}`}
    >
      <span>{prefix}</span>
      {chars.map((char, idx) => {
        if (char >= '0' && char <= '9') {
          const num = Number(char);
          const delay = digitOrder * 0.025;
          digitOrder += 1;
          return (
            <span
              key={`slot-${chars.length - idx}`}
              className="relative inline-block overflow-hidden align-bottom"
              style={{ height: '1.08em', width: '0.62em' }}
            >
              <motion.span
                className="flex flex-col items-center leading-[1.08em]"
                initial={false}
                animate={{ y: `-${num * 1.08}em` }}
                transition={{
                  type: 'spring',
                  stiffness: 230,
                  damping: 26,
                  mass: 0.72,
                  delay,
                }}
              >
                {DIGITS.map((d) => (
                  <span
                    key={d}
                    className="block text-center"
                    style={{ height: '1.08em', lineHeight: '1.08em' }}
                  >
                    {d}
                  </span>
                ))}
              </motion.span>
            </span>
          );
        }

        return (
          <span key={`punct-${idx}`} className="inline-block">
            {char}
          </span>
        );
      })}
    </span>
  );
};
