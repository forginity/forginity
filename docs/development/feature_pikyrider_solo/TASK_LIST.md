# TASK LIST: FEATURE_PIKYRIDER_SOLO

## 1. FEATURE DETAILS

- **Feature Name:** `mobile_apps/pikyrider` (Solo Riding & Navigation Suite - V1)
- **Domain:** TrackRide / PikyRider Motorcycle Navigation & Rider Safety
- **Purpose:** Complete offline-first solo motorcycle riding, route planning, real-time GPS tracing, and safety assistance engine on par with Google Maps and tailored for riders. Enables riders to discover routes, choose road preferences (twisty/scenic, quality asphalt, fastest), inspect corridor POIs (petrol, hospital, police, ATM, mechanic), save offline GeoJSON packages to SQLite, navigate turn-by-turn with voice guidance, trace live GPS paths with road alerts, and trigger emergency SOS alerts.
- **Key Features & Flows:**
  - **Home Page & Ride Hub:** Hero ride launcher, recent rides, saved routes, rider greeting, and quick telemetry summary.
  - **Route Planning & Road Preferences:** Google Maps-style multi-route selection with road preferences (🏍️ Twisty & Scenic, 🛣️ Quality Asphalt, ⚡ Fastest Highway, 🧭 Shortest Distance), elevation profiles, and waypoint management.
  - **POI Marking & Search Along Route:** `react-native-maps` custom markers for Petrol Pumps, Hospitals, Police Stations, ATMs, Puncture/Mechanics, Cafes, and Scenic Viewpoints; corridor spatial filtering; and 1-tap "Add as Stop".
  - **Save & Bookmark Offline Rides:** 1-tap "Save Offline" packaging route geometry, turn maneuvers, and corridor POIs into client-side SQLite storage for 100% offline riding.
  - **Actual Live Ride Navigation (Cockpit HUD):** Fullscreen rider HUD (tab bar hidden), oversized maneuver cards, voice-guided audio prompts via Expo Speech, and floating in-ride controls (Compass Course-Up/North-Up, Recenter, Voice toggle, Add Stop on-the-fly).
  - **Real-Life GPS Tracing, Road Alerts & Battery Saver:** Smooth animated rider pointer, heading/bearing rotation, live breadcrumbs, road hazard alerts (sharp hairpins, potholes, traffic slowdowns), AMOLED pitch-black Battery Saver HUD, and post-ride summary.
  - **SOS Emergency & POI Safety:** One-tap emergency dispatch to saved contacts with live coordinates, and offline proximity discovery for fuel, puncture repair, and hospitals.
- **Tech Stack:** React Native, Expo, TypeScript, SQLite, react-native-maps, Turf.js, Expo Speech, Expo Location.
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 2. PROGRESSIVE TASK MATRIX

| Task ID | Task Title | Key Deliverable | Guide File | Status |
| :--- | :--- | :--- | :--- | :--- |
| `TASK-01` | Home Page & Ride Hub Wiring | Interactive ride launcher, 3D terrain hero, quick start CTA, recent rides list, GPS readiness | [`TASK_01_IMPLEMENTATION_GUIDE.md`](./TASK_01_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-02` | Route Planning & Road Preferences Engine | Google Maps-style multi-route selection, road preferences (Twisty/Scenic, Quality Asphalt, Fastest), elevation profile | [`TASK_02_IMPLEMENTATION_GUIDE.md`](./TASK_02_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-03` | POI Marking, Corridor Discovery & Offline SQLite Persistence | Custom POI markers (Petrol, Hospital, Police, ATM, Repair), search along route corridor, 1-tap "Save Offline" to SQLite | [`TASK_03_IMPLEMENTATION_GUIDE.md`](./TASK_03_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-04` | Actual Live Ride & Turn-by-Turn Voice Navigation | Fullscreen Cockpit HUD, oversized maneuver cards, voice-guided TTS cues, in-ride floating controls (Compass, Recenter, Add Stop) | [`TASK_04_IMPLEMENTATION_GUIDE.md`](./TASK_04_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-05` | Real-Life GPS Pointer, Road Alerts & AMOLED Battery Saver | Smooth bearing rotation, Kalman smoothing, live breadcrumbs, road alerts (hairpins, potholes, traffic), AMOLED black Battery Saver HUD | [`TASK_05_IMPLEMENTATION_GUIDE.md`](./TASK_05_IMPLEMENTATION_GUIDE.md) | `PENDING` |
| `TASK-06` | SOS Emergency, POI Discovery & Safety Divert | One-tap emergency SMS dispatch with live coordinates, proximity lookup for hospital/fuel/repair, single-tap diverter | [`TASK_06_IMPLEMENTATION_GUIDE.md`](./TASK_06_IMPLEMENTATION_GUIDE.md) | `PENDING` |

---

## 3. TASK LIST

### `TASK-01`: Home Page & Ride Hub Wiring
- **Description:** Connect the existing semi-static Home Page dashboard ([`src/app/(app)/index.tsx`](file:///home/vikas/Documents/forginity/mobile_apps/pikyrider/src/app/(app)/index.tsx)) matching Figma design node `347:427`:
  - Rider greeting and live GPS location lock readiness check.
  - Wire up "Solo Ride" and 3D terrain hero to launch route planner (`/(app)/ride/plan`).
  - Wire up "Saved Routes" button to launch offline library (`/(app)/ride/saved`).
  - Wire up "Emergency SOS" button to launch emergency assist drawer.
  - Wire up recent rides history with "Ride Again" triggers pre-filling route waypoints.
- **Guide:** [`TASK_01_IMPLEMENTATION_GUIDE.md`](./TASK_01_IMPLEMENTATION_GUIDE.md)

### `TASK-02`: Route Planning & Road Preferences Engine
- **Description:** Build Google Maps-style route builder allowing riders to compare alternative lines and set road preferences:
  - Origin (defaults to current GPS location) and destination search with geocoding and pin-drop map picker.
  - Multi-route calculation (Primary Coral `#FF8A3D` vs alternative Gray `#4B5563` routes).
  - Road preference pills: 🏍️ Twisty & Scenic (high curvature, mountain passes), 🛣️ Quality Asphalt (avoids broken roads/gravel), ⚡ Fastest Highway, and 🧭 Shortest Distance.
  - Elevation profile graph showing total ascent (+m) and peak altitude.
  - Add intermediate stops and re-order waypoints.
- **Guide:** [`TASK_02_IMPLEMENTATION_GUIDE.md`](./TASK_02_IMPLEMENTATION_GUIDE.md)

### `TASK-03`: POI Marking, Corridor Discovery & Offline SQLite Persistence
- **Description:** Implement custom POI rendering on `react-native-maps` and local offline storage:
  - Custom SVG/View markers for Petrol Pumps, Hospitals, Police Stations, ATMs, Puncture/Mechanics, Cafes, and Scenic Viewpoints.
  - "Search along route" spatial corridor buffer filter (finding POIs within 1.5 km of active route polyline).
  - Interactive POI sheet showing detour impact (+X min) and 1-tap "Add as Stop".
  - SQLite database schemas (`saved_routes`, `route_waypoints`, `cached_pois`) and 1-tap "Save Offline" packager for zero-connectivity riding.
  - `src/app/(app)/ride/saved.tsx` catalog with offline status badges.
- **Guide:** [`TASK_03_IMPLEMENTATION_GUIDE.md`](./TASK_03_IMPLEMENTATION_GUIDE.md)

### `TASK-04`: Actual Live Ride & Turn-by-Turn Voice Navigation
- **Description:** Implement active ride execution mode (fullscreen Cockpit HUD):
  - High-contrast, sunlight-readable dark navigation UI with oversized maneuver icons (sharp turns, roundabouts, forks).
  - Voice-guided turn cues via `expo-speech` timed before maneuvers (1 km, 300m, 50m) and optimized for Bluetooth helmet intercoms.
  - Floating in-ride controls: 🧭 Compass Course-Up (3D heading lock) vs North-Up, 🎯 Recenter camera, 🔊 Voice audio toggle, and ✏️ Add Stop / Edit Route on the fly.
  - Speedometer HUD showing current speed, speed limits, and distance remaining to next stop.
- **Guide:** [`TASK_04_IMPLEMENTATION_GUIDE.md`](./TASK_04_IMPLEMENTATION_GUIDE.md)

### `TASK-05`: Real-Life GPS Pointer, Road Alerts & AMOLED Battery Saver
- **Description:** Real-time vehicle tracking, contextual road safety alerts, and battery preservation:
  - Smooth animated vehicle pointer rotating with device compass bearing; Kalman filtering on GPS coordinates.
  - Live breadcrumb polyline tracing drawing rider's actual path on the map.
  - Contextual road hazard alerts: Sharp hairpin warning in 300m, rough road / gravel patch ahead, traffic slowdown delay.
  - **AMOLED Battery Saver Mode:** Pure pitch-black (`#000000`) HUD shutting down map rendering while keeping large turn arrows, speed, and audio voice cues active.
  - Post-ride debrief summary screen (`src/app/(app)/ride/summary.tsx`) with telemetry scorecard.
- **Guide:** [`TASK_05_IMPLEMENTATION_GUIDE.md`](./TASK_05_IMPLEMENTATION_GUIDE.md)

### `TASK-06`: SOS Emergency, POI Discovery & Safety Divert
- **Description:** Comprehensive rider safety and assistance system:
  - Prominent SOS emergency button triggering immediate SMS to emergency contacts (synced from `services/auth`) with live GPS coordinates link.
  - Offline spatial indexing for critical POIs (fuel stations, 24/7 puncture repair mechanics, hospitals, police stations).
  - Quick-reroute feature allowing riders to divert to the nearest emergency service with a single tap.
- **Guide:** [`TASK_06_IMPLEMENTATION_GUIDE.md`](./TASK_06_IMPLEMENTATION_GUIDE.md)
