# TASK IMPLEMENTATION GUIDE: TASK-06 - Rider Profile & Settings Management Screen

- **Service:** `mobile_apps/pikyrider`
- **Domain:** TrackRide / PikyRider Mobile Rider Profile & Settings Suite
- **Status:** `COMPLETED`
- **Task List:** [`./TASK_LIST.md`](./TASK_LIST.md)
- **Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Progress:** [`../PROGRESS.md`](../PROGRESS.md)
- **Authoritative API Source of Truth:** [`services/auth/README.md`](../../services/auth/README.md#group-g-user-self-service--lifecycle) (`GET/PUT /api/auth/users/me`) and [`Group H: Emergency Contacts`](../../services/auth/README.md#group-h-emergency-contacts-rider-safety) (`GET/POST/DELETE /api/auth/users/me/emergency-contacts`)
- **Figma Design Reference:** [Forginity UI Node `347:445` (Rider Profile) & Node `347:427` (Home Dashboard)](https://www.figma.com/design/sERqI1nBTDZqA6JDZVnRt4/Forginity-Ui?node-id=349-482)

---

## 1. SUMMARY & GOAL

Implement the authenticated Rider Profile and Home screen suites in `mobile_apps/pikyrider` matching the exact Figma designs ([node `349:482`](https://www.figma.com/design/sERqI1nBTDZqA6JDZVnRt4/Forginity-Ui?node-id=349-482)):
- **Device-Native 4-Tab Navigation (`src/app/(app)/_layout.tsx`)**:
  - Tab 1: Home (`index.tsx`)
  - Tab 2: Tours (`tours.tsx`)
  - Tab 3: Activity (`activity.tsx`)
  - Tab 4: Profile (`profile.tsx`)
- **Rider Profile Screen (`src/app/(app)/profile.tsx`)**:
  - Centered rider identity with avatar and verified handle badge.
  - Flat 3-column riding telemetry strip (Planned, Completed, KM ridden).
  - Safety & Account emergency contact card (`Sarah Singh · Spouse`).
  - Seamless Sign Out button revoking backend sessions via `POST /api/auth/session/revoke` and clearing local `SecureStore` tokens.
- **Home Dashboard (`src/app/(app)/index.tsx`)**:
  - Live terrain 3D route hero card, 2x2 quick action grid (Solo Ride, Group Tour, Saved Routes, Emergency SOS), and recent rides history.

---

## 2. SCOPE OF CHANGES

- **Files Created:**
  - `mobile_apps/pikyrider/src/app/(app)/profile.tsx`: Authenticated rider profile screen.
  - `mobile_apps/pikyrider/src/app/(app)/tours.tsx`: Sample expeditions & tours screen.
  - `mobile_apps/pikyrider/src/app/(app)/activity.tsx`: Sample ride activity & telemetry screen.
- **Files Modified:**
  - `mobile_apps/pikyrider/src/app/(app)/_layout.tsx`: Replaced stack with device-native `<Tabs>`.
  - `mobile_apps/pikyrider/src/app/(app)/index.tsx`: Upgraded to full Figma Home Dashboard layout.
  - `mobile_apps/pikyrider/src/types/auth-api.types.ts`: Added `EmergencyContact`, `EmergencyContactsResponse`, `CreateEmergencyContactPayload`, `UserProfileResponse`, `UpdateUserProfilePayload`.
  - `mobile_apps/pikyrider/src/services/auth-api.service.ts`: Added `getUserProfile`, `updateUserProfile`, `getEmergencyContacts`, `addEmergencyContact`, and `deleteEmergencyContact`.

---

## 3. STEP-BY-STEP IMPLEMENTATION

### Step 1: Add Contracts for Profile and Emergency Contacts
- **Target File:** `mobile_apps/pikyrider/src/types/auth-api.types.ts`
- **Action:** Define TypeScript models for `EmergencyContact`, `CreateEmergencyContactPayload`, and `UpdateUserProfilePayload`.

### Step 2: Implement Client API Service Methods
- **Target File:** `mobile_apps/pikyrider/src/services/auth-api.service.ts`
- **Action:** Add REST client calls for `/api/auth/users/me` and `/api/auth/users/me/emergency-contacts` with mock fallback.

### Step 3: Implement Device-Native 4-Tab Navigation
- **Target File:** `mobile_apps/pikyrider/src/app/(app)/_layout.tsx`
- **Action:** Convert `(app)` router layout to `<Tabs>` with dark theme styling, platform safe-area insets, active tint `#FF8A3D`, and inactive tint `#71717A`.

### Step 4: Implement Home Dashboard
- **Target File:** `mobile_apps/pikyrider/src/app/(app)/index.tsx`
- **Action:** Build live terrain card, quick action grid, recent ride list, and top greeting with profile avatar shortcut.

### Step 5: Implement Rider Profile Screen
- **Target File:** `mobile_apps/pikyrider/src/app/(app)/profile.tsx`
- **Action:** Build centered identity, flat 3-column telemetry strip, emergency contact card, and signout action.

---

## 4. VERIFICATION & TESTS

Execute verification commands:
```bash
pnpm --filter pikyrider typecheck
pnpm --filter pikyrider lint
```

---

## 5. RECORD UPDATES

- [x] Update task status in `TASK_LIST.md` to `COMPLETED`.
- [x] Log completion in `docs/development/IMPLEMENTATION_RECORD.md`.
- [x] Refresh progress metrics in `docs/development/PROGRESS.md`.
