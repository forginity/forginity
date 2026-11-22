# TASK LIST: FEATURE_PIKYRIDER_ADS

## 1. FEATURE DETAILS

- **Feature Name:** `mobile_apps/pikyrider` (Google AdMob Free-Tier Monetization Suite - V1)
- **Domain:** TrackRide / PikyRider Monetization & Ad Network Integration
- **Purpose:** Monetize free-tier motorcycle riders using Google AdMob without compromising rider focus or navigation safety. Displays non-intrusive banner and native ads on browsing screens and post-ride recaps, while strictly maintaining an ad-free experience during active turn-by-turn navigation. (V2 introduces paid subscriptions to remove ads entirely).
- **Key Features & Flows:**
  - **AdMob SDK & Privacy Consent:** Setup `react-native-google-mobile-ads` with Google User Messaging Platform (UMP) for GDPR/CCPA compliance.
  - **Non-Intrusive Home & Discovery Banners:** Display adaptive banner ads and native styled cards on Home and Saved Rides screens.
  - **Zero Ads During Active Navigation:** Strict safety rule ensuring no ads or popups appear while the rider is in active navigation mode.
  - **Post-Ride Interstitial / Summary Monetization:** Show a clean interstitial ad upon ending a ride before rendering the final ride recap.
- **Tech Stack:** React Native, Expo, TypeScript, `react-native-google-mobile-ads`, Google AdMob.
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 2. PROGRESSIVE TASK MATRIX

| Task ID | Task Title | Key Deliverable | Guide File | Status |
| :--- | :--- | :--- | :--- | :--- |
| `TASK-01` | Google Mobile Ads SDK Setup & Consent Framework | AdMob app ID initialization, test ads config, Google UMP consent modal | [`TASK_01_IMPLEMENTATION_GUIDE.md`](./TASK_01_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-02` | Non-Intrusive Banner & Native Ad Placements | Home screen banner, Saved Routes native ad card, safety guard during navigation | [`TASK_02_IMPLEMENTATION_GUIDE.md`](./TASK_02_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-03` | Post-Ride Interstitial & Summary Monetization | Pre-loaded interstitial ad on ride end, free-tier flag check, smooth recap transition | [`TASK_03_IMPLEMENTATION_GUIDE.md`](./TASK_03_IMPLEMENTATION_GUIDE.md) | `PENDING` |

---

## 3. TASK LIST

### `TASK-01`: Google Mobile Ads SDK Setup & Consent Framework
- **Description:** Integrate Google Mobile Ads SDK in `mobile_apps/pikyrider`:
  - Install and configure `react-native-google-mobile-ads` with Expo config plugins.
  - Set up Google AdMob App ID environment variables and test ad unit IDs.
  - Implement Google User Messaging Platform (UMP) consent flow for European GDPR and CCPA privacy compliance.
- **Guide:** [`TASK_01_IMPLEMENTATION_GUIDE.md`](./TASK_01_IMPLEMENTATION_GUIDE.md)

### `TASK-02`: Non-Intrusive Banner & Native Ad Placements
- **Description:** Deploy ads on non-safety-critical browsing views:
  - Adaptive anchor banner placed at the bottom of the Home dashboard and Tour discovery views.
  - Native dark-themed ad card blended seamlessly into the "Recent Rides" feed.
  - **Safety Guardrail:** Strict application lock ensuring ad components are completely unmounted and suppressed while in active ride navigation (`(app)/ride`).
- **Guide:** [`TASK_02_IMPLEMENTATION_GUIDE.md`](./TASK_02_IMPLEMENTATION_GUIDE.md)

### `TASK-03`: Post-Ride Interstitial & Summary Monetization
- **Description:** Monetize completed rides on the free rider tier:
  - Pre-load interstitial ad in the background during active riding.
  - Trigger single interstitial display immediately when the rider presses "End Ride" and confirms.
  - Transition smoothly to the completed ride telemetry summary screen upon ad dismissal.
  - Bypass ad completely if user tier is marked as `premium` / `pro` (ready for V2 paid section).
- **Guide:** [`TASK_03_IMPLEMENTATION_GUIDE.md`](./TASK_03_IMPLEMENTATION_GUIDE.md)
