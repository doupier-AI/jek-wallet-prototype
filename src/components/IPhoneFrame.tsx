import React, { useEffect, useState } from 'react';

interface IPhoneFrameProps {
  children: React.ReactNode;
}

const FRAME_W = 417; // 393 screen + 24 hardware titanium bezel
const FRAME_H = 876; // 852 screen + 24 hardware titanium bezel

/**
 * Responsive museum-grade dark-titanium iPhone 16 Pro hardware shell (393x852 logical viewport).
 * Scales proportionally to fit desktop laptop viewports cleanly without awkward scrollbars.
 */
export const IPhoneFrame: React.FC<IPhoneFrameProps> = ({ children }) => {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const availH = window.innerHeight - 36;
      const availW = window.innerWidth - 440;
      const scaleH = availH / FRAME_H;
      const scaleW = availW > 320 ? availW / FRAME_W : 1;
      const next = Math.min(1, Math.max(0.62, Math.min(scaleH, scaleW)));
      setScale(next);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  return (
    <div
      className="relative shrink-0 flex items-center justify-center"
      style={{
        width: Math.round(FRAME_W * scale),
        height: Math.round(FRAME_H * scale),
      }}
    >
      <div
        className="relative origin-center"
        style={{
          width: FRAME_W,
          height: FRAME_H,
          transform: `scale(${scale})`,
          borderRadius: 58,
          padding: 11,
          background:
            'linear-gradient(148deg, #4f524c 0%, #242622 15%, #141613 44%, #2a2d28 74%, #111310 100%)',
          boxShadow:
            '0 44px 92px rgba(0,0,0,0.9), 0 14px 30px rgba(0,0,0,0.74), 0 0 0 1px rgba(255,255,255,0.14), inset 0 1.5px 1.5px rgba(255,255,255,0.34), inset 0 -1px 2px rgba(0,0,0,0.88)',
        }}
      >
        {/* Physical titanium hardware buttons */}
        <div
          className="absolute -left-[3px] top-[142px] h-[28px] w-[3px] rounded-l-[2px]"
          style={{
            background: 'linear-gradient(180deg, #40433e 0%, #1e201d 50%, #323530 100%)',
          }}
        />
        <div
          className="absolute -left-[3px] top-[188px] h-[52px] w-[3px] rounded-l-[2px]"
          style={{
            background: 'linear-gradient(180deg, #40433e 0%, #1e201d 50%, #323530 100%)',
          }}
        />
        <div
          className="absolute -left-[3px] top-[252px] h-[52px] w-[3px] rounded-l-[2px]"
          style={{
            background: 'linear-gradient(180deg, #40433e 0%, #1e201d 50%, #323530 100%)',
          }}
        />
        <div
          className="absolute -right-[3px] top-[208px] h-[76px] w-[3px] rounded-r-[2px]"
          style={{
            background: 'linear-gradient(180deg, #40433e 0%, #1e201d 50%, #323530 100%)',
          }}
        />

        {/* Inner pitch-black OLED bezel */}
        <div
          className="h-full w-full rounded-[48px] bg-[#020302] p-[3px]"
          style={{
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06), 0 0 0 1px rgba(0,0,0,0.94)',
          }}
        >
          {/* 393x852 App Screen Canvas */}
          <div
            className="relative flex h-full w-full flex-col overflow-hidden rounded-[45px]"
            style={{
              background:
                'radial-gradient(ellipse 95% 36% at 22% 4%, rgba(200, 255, 46, 0.065) 0%, rgba(8, 10, 7, 0) 70%), #080A07',
            }}
          >
            {/* iOS Status Bar + Dynamic Island */}
            <div className="relative z-40 flex h-[48px] shrink-0 items-center justify-between px-[26px] pt-[14px] select-none">
              <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-[#F4F7F2] tabular-nums">
                9:41
              </span>

              <div
                className="absolute left-1/2 top-[11px] flex h-[29px] w-[106px] -translate-x-1/2 items-center justify-end rounded-[16px] bg-black pr-[9px]"
                style={{ boxShadow: '0 0 0 0.5px rgba(255,255,255,0.06)' }}
              >
                <div
                  className="relative h-[10px] w-[10px] rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle at 38% 35%, #233354 0%, #0d1324 55%, #040508 100%)',
                    boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
                  }}
                >
                  <span className="absolute left-[2.5px] top-[2.5px] h-[2px] w-[2px] rounded-full bg-[#91C3FF]/60" />
                </div>
              </div>

              <div className="flex items-center gap-[5px] text-[#F4F7F2]">
                <svg width="15" height="10" viewBox="0 0 15 10" fill="currentColor">
                  <rect x="0" y="6.5" width="2.4" height="3.5" rx="0.6" />
                  <rect x="3.8" y="4.5" width="2.4" height="5.5" rx="0.6" />
                  <rect x="7.6" y="2.3" width="2.4" height="7.7" rx="0.6" />
                  <rect x="11.4" y="0" width="2.4" height="10" rx="0.6" />
                </svg>
                <svg
                  width="13"
                  height="10"
                  viewBox="0 0 16 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                >
                  <path d="M1.5 4.2C5.2 0.8 10.8 0.8 14.5 4.2" />
                  <path d="M4.2 7C6.4 5 9.6 5 11.8 7" />
                  <circle cx="8" cy="10.2" r="1.2" fill="currentColor" stroke="none" />
                </svg>
                <svg width="22" height="11" viewBox="0 0 24 12" fill="none">
                  <rect
                    x="0.7"
                    y="1"
                    width="19.5"
                    height="10"
                    rx="2.5"
                    stroke="currentColor"
                    strokeOpacity="0.45"
                    strokeWidth="1.1"
                  />
                  <rect x="2.3" y="2.6" width="15.8" height="6.8" rx="1.2" fill="currentColor" />
                  <path
                    d="M21.8 4.2V7.8C22.6 7.4 23 6.8 23 6C23 5.2 22.6 4.6 21.8 4.2Z"
                    fill="currentColor"
                    fillOpacity="0.5"
                  />
                </svg>
              </div>
            </div>

            {/* Active App Content */}
            <div className="relative flex flex-1 flex-col overflow-hidden">{children}</div>

            {/* iOS Home Indicator */}
            <div className="pointer-events-none absolute bottom-[7px] left-1/2 z-40 h-1 w-[124px] -translate-x-1/2 rounded-full bg-white/25" />
          </div>
        </div>
      </div>
    </div>
  );
};
