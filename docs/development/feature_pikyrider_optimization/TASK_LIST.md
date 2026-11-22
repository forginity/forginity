# TASK LIST: FEATURE_PIKYRIDER_OPTIMIZATION

## 1. FEATURE DETAILS

- **Feature Name:** `mobile_apps/pikyrider` (Performance & Offline Optimization Suite - V1 Final Capstone)
- **Domain:** TrackRide / PikyRider Mobile Performance, Battery Longevity & Offline Resilience
- **Purpose:** Engineering optimizations for long-distance motorcycle touring. Ensures all-day battery efficiency, smooth 60 FPS map rendering without stutter, compact offline tile caching, and reliable background telemetry synchronization without data loss.
- **Key Features & Flows:**
  - **Battery & GPS Adaptive Throttling:** Intelligently throttle location sampling rates when stationary or cruising; manage Android/iOS wake locks efficiently.
  - **Offline Vector Tile Storage & Corridor Compression:** Download and compress vector map tiles along route corridors with LRU cache eviction.
  - **60 FPS Map & HUD Rendering:** Reanimated worklet-based pointer animation, zero UI thread blocking, lightweight SVG telemetry overlays.
  - **Network Reconnection & Resilient Auto-Sync:** Queue offline telemetry in SQLite and batch-sync with backend services upon cellular reconnection.
- **Tech Stack:** React Native, Expo, TypeScript, SQLite, `react-native-reanimated`, `expo-keep-awake`, `expo-battery`.
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 2. PROGRESSIVE TASK MATRIX

| Task ID | Task Title | Key Deliverable | Guide File | Status |
| :--- | :--- | :--- | :--- | :--- |
| `TASK-01` | Battery Longevity & Adaptive GPS Throttling | Speed-adaptive location polling, idle sleep detection, intelligent wake-lock controller | [`TASK_01_IMPLEMENTATION_GUIDE.md`](./TASK_01_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-02` | Offline Vector Tile Storage & Corridor Compression | SQLite vector tile blob cache, corridor bounding box downloader, LRU eviction | [`TASK_02_IMPLEMENTATION_GUIDE.md`](./TASK_02_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-03` | 60 FPS Map & HUD Rendering Performance | Reanimated worklet pointer interpolation, zero frame drops, memoized SVG overlays | [`TASK_03_IMPLEMENTATION_GUIDE.md`](./TASK_03_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-04` | Network Recovery & Background Telemetry Auto-Sync | Offline sync queue, idempotent telemetry batching, retry backoff on reconnect | [`TASK_04_IMPLEMENTATION_GUIDE.md`](./TASK_04_IMPLEMENTATION_GUIDE.md) | `PENDING` |

---

## 3. TASK LIST

### `TASK-01`: Battery Longevity & Adaptive GPS Throttling
- **Description:** Optimize device battery usage during multi-hour motorcycle rides:
  - Dynamically scale GPS polling interval: high-frequency (1s) at highway speeds or near turns, low-frequency (5-10s) when stopped at traffic lights or resting.
  - Mount intelligent `KeepAwake` controller to keep screen active only during active navigation and dim or sleep during prolonged stops.
  - Battery level monitoring displaying low-power warnings and auto-switching to battery-saver map style below 20%.
- **Guide:** [`TASK_01_IMPLEMENTATION_GUIDE.md`](./TASK_01_IMPLEMENTATION_GUIDE.md)

### `TASK-02`: Offline Vector Tile Storage & Corridor Compression
- **Description:** Implement space-efficient offline map caching:
  - Cache vector map tiles along the planned route corridor (buffer radius of 5km) rather than entire states.
  - Store compressed tile blobs in SQLite with index on `z/x/y` coordinates.
  - Implement LRU (Least Recently Used) cache eviction allowing riders to set max storage limits (e.g. 500MB / 2GB).
- **Guide:** [`TASK_02_IMPLEMENTATION_GUIDE.md`](./TASK_02_IMPLEMENTATION_GUIDE.md)

### `TASK-03`: 60 FPS Map & HUD Rendering Performance
- **Description:** Guarantee buttery smooth 60 FPS rendering on budget and mid-tier Android devices:
  - Run rider pointer coordinate animation and heading rotation entirely on the UI thread via `react-native-reanimated` worklets.
  - Eliminate React re-render cascades on high-frequency GPS coordinate emissions using Zustand transient subscriptions.
  - Optimize map polyline simplify algorithms with Douglas-Peucker to reduce vertex count.
- **Guide:** [`TASK_03_IMPLEMENTATION_GUIDE.md`](./TASK_03_IMPLEMENTATION_GUIDE.md)

### `TASK-04`: Network Recovery & Background Telemetry Auto-Sync
- **Description:** Ensure zero telemetry data loss when riding in and out of signal dead zones:
  - Buffer ride checkpoints, speed telemetry, and emergency logs in local SQLite table.
  - Listen for network reconnection events and dispatch batched payloads with exponential backoff.
  - Implement idempotency keys to prevent duplicate ride logs on intermittent connections.
- **Guide:** [`TASK_04_IMPLEMENTATION_GUIDE.md`](./TASK_04_IMPLEMENTATION_GUIDE.md)
