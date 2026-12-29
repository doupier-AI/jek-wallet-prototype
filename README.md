# JEK Wallet — Interactive JEKash Prototype

An interactive mobile-first fintech prototype for the **JEK Product Assessment**, demonstrating how **Unified Cross-Currency JEKash Pooling**, a **`<1s` Tactile Earn Drop Hook**, **Instant Tap-to-Offset**, and **Peak-End Auto-Offset & Apple Pay Habit Loops** eliminate cashback deadweight and turn JEK Card into a user's default everyday payment method across Hong Kong and Japan.

---

## Product Thesis

1. **Zero-Config Auto-Pooling (`0% FX` Unified Pool)**: Users accrue JEKash in original spend currencies (20+ supported currencies per Clause 5.4), and all foreign balances auto-pool seamlessly into HKD at `0% FX` (matching currency draws first on foreign spends). Zero user toggles needed.
2. **`<1s` Visceral Earn Feedback**: Every card swipe reinforces the reward loop in under 1 second via a black-scrim focus vault where the tactile 3D Official JEKash badge drops into a stealth matte collector aperture with restrained acid-lime bloom and tabular value readout.
3. **Peak-End Habit Conversion**: Immediately following the user's first manual offset (`Coffee's on JEKash`), we capture peak delight to convert users into **Auto-Offset** + **Apple Pay Default Card**.
4. **Honest Edge States**: When spendable JEKash dips below the `HK$1.00` minimum offset (`HK$0.93`), a Goal-Gradient progress bar (`93%` · *"HK$0.07 more to unlock your next instant offset"*) prevents dead-end frustration while keeping Clause 5.3 loyalty compliance transparent.

---

## 3-Minute Live Demo Flow (5-Step Golden Path)

By default, the deployed site presents a **clean, distraction-free UI prototype** centered inside a dark-titanium iPhone frame. Click the **discreet icon button in the bottom-right corner** (or the compact **Demo** pill on mobile) to trigger simulated spends without side-panel clutter. Append `?demo=1` to open the full guided simulator sidebar, `?mode=lab` for the standalone Component Lab, or `?lang=zh-HK` for Hong Kong Traditional Chinese:

1. **Explore the Curve-Style Smart Funding Deck & Multi-Currency Pool**
   - Hover/drag **JEK Platinum JCB** (`3567 72•• •• 0094`) to experience 3D tilt + `metallic-glare-sweep`, toggle the Eye reveal / 1-Tap Copy credentials strip, and switch across linked funding sources (**HSBC Visa `**9485`** and **Mastercard `**9405`**) to see strict card-scoped summaries and filtered transactions.
   - Tap **Unified JEKash (`HK$59.04`)** to inspect the read-only transparent multi-currency breakdown (`HKD / JPY / USD · 0% FX`).
2. **Simulate HK Spend · Pacific Coffee (`HK$48.00`)**
   - Triggers the **`<1s` JEKash Drop Hook** (`+HK$1.44`), rolling Unified JEKash smoothly to **`HK$60.48`** and placing `Pacific Coffee · Central` with its electric acid-lime **`Offset HK$48`** CTA at the top of Recent Activity.
3. **Tap-to-Offset (`HK$48.00`)**
   - Drag the slider or tap **Full** to inspect live cross-currency pooling (`HK$19.50 HKD + ¥480 JPY (HK$24.60) + US$0.50 USD (HK$3.90) = HK$48.00 · 0% FX`, leaving **`US$1.60 = HK$12.48`** exact).
   - Confirm for the `~0.65s` tactile **`OFFSET -HK$48.00`** stamp transitioning into the **Peak-End Success Sheet**.
4. **Convert on Peak-End (`Auto-Offset` + `Apple Pay Default`)**
   - Toggle **Turn on Auto-Offset** (inspect threshold rules `All / ≥ HK$10 / ≥ HK$50`) and tap **Set JEK Card as Default in Apple Pay**.
5. **Simulate Next Spend · HK Taxi (`HK$62.00`) + Bonus JP Spend (`7-Eleven Tokyo ¥1,500`)**
   - **HK Taxi** triggers `+HK$0.93` Drop Hook, immediately displays **`Auto-Saved HK$12.48 · Net paid HK$49.52`**, and lands the pool at **`HK$0.93`** — naturally activating the **`< HK$1.00` Goal-Gradient Edge State** (`93%`).
   - **7-Eleven Tokyo (`¥1,500`)** credits **`+¥30 JPY`** directly into the JPY pocket (`+¥30 JPY · ≈ HK$1.54`), proving original-currency accrual.

---

## Modular Motion Architecture & Component Lab

Each of the 3 signature interaction primitives is isolated under `src/components/motion/` with its own typed `DEFAULT_*_CONFIG` export and live prop overrides — tweak one file without ever risking side effects elsewhere:

| Module | File | Responsibility & Tunable Config |
| :--- | :--- | :--- |
| **01 · Card Parallax & Glare** | `src/components/motion/MetallicCardSurface.tsx` | 60fps GPU 3D tilt, inner depth parallax (wordmark / JCB / right-side EMV chip), 20° specular strip light + rim catchlight (`DEFAULT_METALLIC_GLARE_CONFIG`) |
| **Pure Card Faces** | `src/components/motion/CardFaces.tsx` | Pure visual artwork for `JEKPlatinumFace`, `HSBCVisaFace`, and `MastercardUsdFace` (zero motion logic) |
| **02 · Wallet Card Stack** | `src/components/motion/WalletCardStack.tsx` | Peeking rear-card stack, spring cycling (`Switch Card` / tap peek / swipe), indicator pills, `glarePulseKey` dispatch (`DEFAULT_CARD_STACK_CONFIG`) |
| **03 · `<1s` Drop Hook** | `src/components/motion/JEKashDropHook.tsx` | Black-scrim focus overlay, short-distance organic rotating drop & aperture clipping (`DEFAULT_DROP_HOOK_CONFIG`) |
| **Stealth Box & Ref-1 Badge** | `src/components/motion/StealthCollectorBox.tsx`, `src/components/motion/JEKashBadgeCanvas.tsx` | Supersampled Canvas PBR matte collector box (front/back split lip + restrained glow) & curled-corner 3D JEKash badge |
| **Component Lab Workbench** | `src/components/MotionLabView.tsx` | Standalone 3-tab tuning studio (`Full App` \| `Component Lab` pill or `?mode=lab`) with real-time sliders, `Copy Config JSON`, and live sync back to `Full App` |

## Visual & Motion Architecture

- **Design System**: Fusion of Stringers `onyx-trellis` (`#080A07` deep onyx canvas, floating dark pill dock, single electric acid-lime `#C8FF2E` accent discipline) + `basalt-period` (`26px` plush dark basalt surfaces, airy hierarchy, `tabular-nums`).
- **60fps Motion Primitives**:
  - `wallet-stack-card-peek` — spring-driven peeking card deck + odometer rolling balance digits
  - `metallic-glare-sweep` — 20°-tilted specular studio strip light sweeping at 2× card tilt velocity
  - Custom `<1s` JEKash Drop Hook — clipped aperture layering behind a supersampled Canvas PBR stealth vault + Ref-1 curled-corner 3D badge
- **Tech Stack**: React 18 · TypeScript · Vite 6 · Tailwind CSS 3 · Framer Motion 11 · Lucide React

---

## Local Development & 1-Command Deploy

```bash
# Install & run locally
npm install
npm run dev

# Production build & local preview
npm run build
npm run preview
```

### Deploy to Vercel (SPA rewrite pre-configured in `vercel.json`)

Import this GitHub repository directly in [Vercel Dashboard](https://vercel.com/new) (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`), or run locally via CLI:

```bash
vercel login
vercel --prod
```
