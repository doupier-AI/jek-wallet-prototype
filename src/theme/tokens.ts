/**
 * JEK Wallet V2 Fusion Design Tokens
 * Anchored on Stringers `onyx-trellis` + `basalt-period` + Official JEKash Acid-Lime
 */
export const TOKENS = {
  canvas: {
    studio: '#050604',
    screen: '#080A07',
    scrim: 'rgba(4, 5, 4, 0.91)',
  },
  surface: {
    basaltTop: '#1B1E19',
    basaltMid: '#131612',
    basaltLow: '#10120F',
    raised: '#1D201A',
    pill: 'rgba(255, 255, 255, 0.045)',
    dock: 'rgba(25, 28, 24, 0.92)',
  },
  border: {
    hairline: 'rgba(255, 255, 255, 0.08)',
    hairlineStrong: 'rgba(255, 255, 255, 0.14)',
    limeRim: 'rgba(200, 255, 46, 0.34)',
  },
  accent: {
    lime: '#C8FF2E',
    limeBright: '#C4F814',
    limeDeep: '#89BC00',
    onLime: '#090C06',
    limeSoft: 'rgba(200, 255, 46, 0.13)',
  },
  ink: {
    primary: '#F5F8F3',
    secondary: '#B6BDB2',
    muted: '#848C80',
    dim: '#60685D',
  },
  radius: {
    card: 26,
    cardLarge: 28,
    sheet: 30,
    row: 16,
    pill: 9999,
  },
  // Stringers motion spring curves ported faithfully to Framer Motion
  springs: {
    // wallet-stack-card-peek: top/focus spring (res ~0.46, damping ~0.64)
    cardStack: { type: 'spring' as const, stiffness: 220, damping: 23, mass: 0.92 },
    // metallic-glare-sweep: pointer follow tilt (res ~0.32, damping ~0.75)
    cardTilt: { stiffness: 280, damping: 26, mass: 0.65 },
    // metallic-glare-sweep: release settle (res ~1.0, damping ~0.58)
    cardSettle: { stiffness: 140, damping: 18, mass: 0.9 },
    // tactile recoil / sheet spring
    sheet: { type: 'spring' as const, stiffness: 320, damping: 32, mass: 0.9 },
    // crisp button / stamp detent
    detent: { type: 'spring' as const, stiffness: 460, damping: 28 },
    // vault slot recoil on badge drop
    vaultRecoil: { type: 'spring' as const, stiffness: 540, damping: 20 },
  },
} as const;
