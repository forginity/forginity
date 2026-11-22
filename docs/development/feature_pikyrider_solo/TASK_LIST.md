# TASK LIST: FEATURE_PIKYRIDER_SOLO

## 1. FEATURE DETAILS

- **Feature Name:** `mobile_apps/pikyrider` (Solo Riding & Navigation Suite - V1)
- **Domain:** TrackRide / PikyRider Motorcycle Navigation & Rider Safety
- **Purpose:** Complete offline-first solo motorcycle riding, route planning, real-time GPS tracing, and safety assistance engine. Enables riders to discover routes, plan multi-stop itineraries, save routes for offline exploration, navigate turn-by-turn with voice guidance, trace live GPS paths, and trigger emergency SOS alerts.
- **Key Features & Flows:**
  - **Home Page & Ride Hub:** Hero ride launcher, recent rides, saved routes, rider greeting, and quick telemetry summary.
  - **Route Planning & Multi-Stop Management:** Plan route from A to B with interactive waypoints and intermediate stops (fuel, food, scenic viewpoints).
  - **Save & Bookmark Rides:** Cache planned routes and offline vector map tiles locally in device storage/SQLite.
  - **Actual Live Ride Navigation:** Fullscreen rider HUD, upcoming maneuver cards, voice-guided audio prompts via Expo Speech.
  - **Real-Life GPS Pointer Tracing & Telemetry:** Smooth animated rider pointer, heading/bearing rotation, live polyline breadcrumbs, current/top/average speed, and altitude.
  - **SOS Emergency & POI Safety:** One-tap emergency dispatch to saved contacts with live coordinates, and offline proximity discovery for fuel, puncture repair, and hospitals.
- **Tech Stack:** React Native, Expo, TypeScript, SQLite, Turf.js, Expo Speech, Expo Location.
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 2. PROGRESSIVE TASK MATRIX

| Task ID | Task Title | Key Deliverable | Guide File | Status |
| :--- | :--- | :--- | :--- | :--- |
| `TASK-01` | Home Page & Ride Hub | Interactive ride launcher, 3D terrain hero, quick start CTA, recent rides list | [`TASK_01_IMPLEMENTATION_GUIDE.md`](./TASK_01_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-02` | Route Planning & Multi-Stop Management | A-to-B route calculation, interactive waypoints, add stops (fuel/food), elevation profile | [`TASK_02_IMPLEMENTATION_GUIDE.md`](./TASK_02_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-03` | Save & Bookmark Offline Rides | Local SQLite route persistence, offline route package caching, bookmark toggle | [`TASK_03_IMPLEMENTATION_GUIDE.md`](./TASK_03_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-04` | Actual Live Ride & Turn-by-Turn Voice Navigation | Fullscreen HUD navigation screen, upcoming turn maneuver cards, voice-guided TTS cues | [`TASK_04_IMPLEMENTATION_GUIDE.md`](./TASK_04_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-05` | Real-Life GPS Pointer Tracing & Telemetry | Smooth animated rider position pointer, heading alignment, live polyline breadcrumb tracing | [`TASK_05_IMPLEMENTATION_GUIDE.md`](./TASK_05_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-06` | SOS Emergency, POI Discovery & Safety | One-tap emergency SMS/data dispatch with coordinates, proximity lookup for hospital/fuel/repair | [`TASK_06_IMPLEMENTATION_GUIDE.md`](./TASK_06_IMPLEMENTATION_GUIDE.md) | `PENDING` |

---

## 3. TASK LIST

### `TASK-01`: Home Page & Ride Hub
- **Description:** Implement the interactive Home Page dashboard matching Figma design node `347:427`:
  - Rider greeting and current location indicator.
  - 3D terrain map preview hero with one-tap "Start Ride" quick action.
  - Action grid for "New Trip", "Scooter / Fantasy Ride", "Shipment", and "Office / Commute".
  - Recent rides history list with "Order again / Re-ride" triggers and destination badges.
- **Guide:** [`TASK_01_IMPLEMENTATION_GUIDE.md`](./TASK_01_IMPLEMENTATION_GUIDE.md)

### `TASK-02`: Route Planning & Multi-Stop Management
- **Description:** Build route builder allowing riders to create custom itineraries:
  - Select origin and destination with geocoding search and pin-drop map picker.
  - Add intermediate stops along the route (fuel stations, restaurants, scenic overlooks).
  - Re-order stops via drag-and-drop or order index buttons.
  - Calculate total distance, estimated travel duration, and terrain elevation preview.
- **Guide:** [`TASK_02_IMPLEMENTATION_GUIDE.md`](./TASK_02_IMPLEMENTATION_GUIDE.md)

### `TASK-03`: Save & Bookmark Offline Rides
- **Description:** Implement local route persistence and offline package management:
  - Save planned routes and custom GPX trails into client-side SQLite storage.
  - Pre-fetch and cache vector map tiles along the route corridor for 100% offline riding.
  - "Saved Rides" tab allowing riders to browse, rename, or launch cached routes without cellular connectivity.
- **Guide:** [`TASK_03_IMPLEMENTATION_GUIDE.md`](./TASK_03_IMPLEMENTATION_GUIDE.md)

### `TASK-04`: Actual Live Ride & Turn-by-Turn Voice Navigation
- **Description:** Implement active ride execution mode:
  - High-contrast, sunlight-readable dark navigation UI with oversized maneuver icons.
  - Step-by-step turn instructions (e.g. "In 200m, turn right onto Mountain Pass Rd").
  - Helmet-intercom optimized voice guidance using Expo Speech with configurable audio frequency.
  - Speedometer HUD showing current speed, speed limits, and distance remaining to next stop.
- **Guide:** [`TASK_04_IMPLEMENTATION_GUIDE.md`](./TASK_04_IMPLEMENTATION_GUIDE.md)

### `TASK-05`: Real-Life GPS Pointer Tracing & Telemetry
- **Description:** Real-time location tracking and path rendering:
  - High-precision GPS tracking with kalman-filtered coordinates to eliminate jitter.
  - Animated vehicle pointer that smoothly rotates to match device compass heading/bearing.
  - Real-time polyline breadcrumb tracing drawing the rider's actual path on the map.
  - Real-time telemetry computing current speed, top speed, average speed, elevation gain, and elapsed riding time.
- **Guide:** [`TASK_05_IMPLEMENTATION_GUIDE.md`](./TASK_05_IMPLEMENTATION_GUIDE.md)

### `TASK-06`: SOS Emergency, POI Discovery & Safety
- **Description:** Comprehensive rider safety and assistance system:
  - Prominent SOS emergency button triggering immediate alerts to emergency contacts (from `services/auth`) containing real-time GPS coordinates.
  - Offline spatial indexing for critical POIs (fuel stations, 24/7 puncture repair mechanics, hospitals).
  - Quick-reroute feature allowing riders to divert to the nearest emergency service with a single tap.
- **Guide:** [`TASK_06_IMPLEMENTATION_GUIDE.md`](./TASK_06_IMPLEMENTATION_GUIDE.md)
