# TASK LIST: FEATURE_PIKYRIDER_SOLO

## 1. SERVICE DETAILS

- **Feature Name:** `mobile_apps/pikyrider` (Solo Riding & Offline Navigation Suite)
- **Domain:** TrackRide / PikyRider Motorcycle Navigation & Rider Safety
- **Purpose:** Offline-first, voice-guided navigation, connectivity awareness, and safety assistance engine tailored specifically for motorcycle riders navigating remote routes beyond the reach of cellular networks.
- **Key Features & Flows:**
  - Real-time network connectivity detection and top-level Offline Mode banner.
  - Route planning, GPX import, and offline vector map pack caching.
  - Voice-guided turn-by-turn navigation engine optimized for helmet communicators.
  - Off-route deviation detection (>50m) and acoustic re-routing alerts.
  - Offline emergency POI lookup (fuel, repair, hospitals) within proximity radius.
  - Solo ride recording (telemetry, duration, distance, elevation, top/avg speed) in local SQLite with background sync upon reconnection.
- **Tech Stack:** React Native, Expo, TypeScript, SQLite, Turf.js, Expo Speech, Expo Network / NetInfo.
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 2. PROGRESSIVE TASK MATRIX

| Task ID | Task Title | Key Deliverable | Guide File | Status |
| :--- | :--- | :--- | :--- | :--- |
| `TASK-01` | Offline Connectivity Detection & Status Banner | Network observer hook, global offline indicator, local-first mode switch | [`TASK_01_IMPLEMENTATION_GUIDE.md`](./TASK_01_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-02` | Solo Route Planning & Offline Map Cache Engine | Route generator, GPX import, offline tile download manager | [`TASK_02_IMPLEMENTATION_GUIDE.md`](./TASK_02_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-03` | Voice-Guided Turn-by-Turn Audio Navigation | TTS prompts, upcoming turn warnings, distance countdowns | [`TASK_03_IMPLEMENTATION_GUIDE.md`](./TASK_03_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-04` | Off-Route Deviation Detection & Smart Re-route | Real-time GPS deviation threshold check, audio recalculation alert | [`TASK_04_IMPLEMENTATION_GUIDE.md`](./TASK_04_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-05` | Emergency POIs & Proximity Discovery | Offline and online lookup for fuel stations, mechanics, and hospitals | [`TASK_05_IMPLEMENTATION_GUIDE.md`](./TASK_05_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-06` | Solo Ride Telemetry Logging, SQLite & Auto-Sync | Local SQLite storage, telemetry sync with backend, ride summary recap | [`TASK_06_IMPLEMENTATION_GUIDE.md`](./TASK_06_IMPLEMENTATION_GUIDE.md) | `PENDING` |

---

## 3. TASK LIST

### `TASK-01`: Offline Connectivity Detection & Status Banner
- **Description:** Implement network connectivity observer tracking cell and Wi-Fi transitions.
  Render floating non-intrusive status banner indicating offline navigation state when internet signal drops.
- **Guide:** [`TASK_01_IMPLEMENTATION_GUIDE.md`](./TASK_01_IMPLEMENTATION_GUIDE.md) (Covers scope, step-by-step code, test cases, and security gates.)

### `TASK-02`: Solo Route Planning & Offline Map Cache Engine
- **Description:** Implement route generation from origin to destination coordinates with waypoint support.
  Build offline map pack caching module to download vector tiles for designated geographic bounding boxes.
- **Guide:** [`TASK_02_IMPLEMENTATION_GUIDE.md`](./TASK_02_IMPLEMENTATION_GUIDE.md) (Covers scope, step-by-step code, test cases, and security gates.)

### `TASK-03`: Voice-Guided Turn-by-Turn Audio Navigation
- **Description:** Connect GPS location updates to maneuver step instructions.
  Dispatch helmet-intercom optimized text-to-speech audio prompts using Expo Speech.
- **Guide:** [`TASK_03_IMPLEMENTATION_GUIDE.md`](./TASK_03_IMPLEMENTATION_GUIDE.md) (Covers scope, step-by-step code, test cases, and security gates.)

### `TASK-04`: Off-Route Deviation Detection & Smart Re-route
- **Description:** Implement geo-spatial polyline proximity checks with Turf.js.
  Trigger audible re-route alerts when distance to the planned route exceeds 50 meters and recalculate paths.
- **Guide:** [`TASK_04_IMPLEMENTATION_GUIDE.md`](./TASK_04_IMPLEMENTATION_GUIDE.md) (Covers scope, step-by-step code, test cases, and security gates.)

### `TASK-05`: Emergency POIs & Proximity Discovery
- **Description:** Build emergency POI index covering fuel stations, puncture repair shops, and hospitals.
  Provide one-tap reroute to the nearest emergency service with offline spatial indexing.
- **Guide:** [`TASK_05_IMPLEMENTATION_GUIDE.md`](./TASK_05_IMPLEMENTATION_GUIDE.md) (Covers scope, step-by-step code, test cases, and security gates.)

### `TASK-06`: Solo Ride Telemetry Logging, SQLite & Auto-Sync
- **Description:** Record real-time speed, elevation, heading, and distance into client-side SQLite storage.
  Generate post-ride summary metrics and sync ride history with central database when network is restored.
- **Guide:** [`TASK_06_IMPLEMENTATION_GUIDE.md`](./TASK_06_IMPLEMENTATION_GUIDE.md) (Covers scope, step-by-step code, test cases, and security gates.)
