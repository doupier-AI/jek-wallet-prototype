/**
 * Thin compatibility wrapper around the isolated `WalletCardStack` motion module.
 * All stack/switch physics live in `src/components/motion/WalletCardStack.tsx`.
 * All 3D tilt/parallax/glare physics live in `src/components/motion/MetallicCardSurface.tsx`.
 * All card visual artwork lives in `src/components/motion/CardFaces.tsx`.
 */
export {
  WalletCardStack as CardStackDeck,
  type WalletCardStackProps as CardStackDeckProps,
} from './motion/WalletCardStack';
