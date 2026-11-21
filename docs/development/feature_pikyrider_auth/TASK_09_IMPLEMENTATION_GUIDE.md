# TASK IMPLEMENTATION GUIDE: TASK-09 - Hardening, Error Handling & Session Recovery

- **Service:** `mobile_apps/pikyrider`
- **Status:** `COMPLETED`
- **Task List:** [`./TASK_LIST.md`](./TASK_LIST.md)
- **Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 1. SUMMARY & GOAL

Harden the PikyRider mobile authentication and session layer against transient network drops, request timeouts, and token expiration. Implement automatic 401 response interception with single-flight silent token refresh and replay across all authenticated API endpoints. Delegate general offline map caching and navigation connectivity banners to the dedicated Solo Navigation Suite (`feature_pikyrider_solo`).

---

## 2. SCOPE OF CHANGES

- **Files Modified:**
  - `mobile_apps/pikyrider/src/services/auth-api.service.ts`: Added single-flight mutex `refreshAccessToken()` and `fetchWithAuthAndRetry()` interceptor.
  - `mobile_apps/pikyrider/src/services/session-manager.service.ts`: Cold-start resilience when network is unreachable.
- **Out of Scope (Moved to `feature_pikyrider_solo`):**
  - Offline vector tile caching.
  - Turn-by-turn voice prompts and offline route deviation detection.
  - Global navigation offline status banners.

---

## 3. STEP-BY-STEP IMPLEMENTATION

### Step 1: Single-Flight Refresh Mutex in AuthApiService
- **Target File:** `mobile_apps/pikyrider/src/services/auth-api.service.ts`
- **Implementation:**
  - Added `refreshPromise: Promise<string | null> | null` to prevent stampeding multiple refresh requests simultaneously.
  - Implemented `refreshAccessToken()` reading stored refresh token from `sessionStorageService`, calling `POST /api/auth/session/refresh`, saving new tokens, and updating `useOnboardingStore`.
  - Added automatic purge of credentials if refresh token is expired or revoked (`SESSION_REVOKED`).

### Step 2: Authenticated Fetch with Silent Retry Interceptor
- **Target File:** `mobile_apps/pikyrider/src/services/auth-api.service.ts`
- **Implementation:**
  - Created `fetchWithAuthAndRetry(url, options, accessToken, retryCount)`.
  - On `401 Unauthorized` and `retryCount === 0`, invokes `refreshAccessToken()` and re-dispatches original request with the fresh token.
  - Integrated with `getCurrentSession`, `getUserProfile`, `updateUserProfile`, `getEmergencyContacts`, `addEmergencyContact`, and `deleteEmergencyContact`.

### Step 3: Verification
- **Commands:**
  - `pnpm --filter pikyrider typecheck` $\rightarrow$ 0 errors.
  - `pnpm --filter pikyrider lint` $\rightarrow$ 0 errors.

---

## 4. SECURITY & GUARDRAILS

- [x] **Single-flight token refresh.** Prevents concurrent race conditions when multiple API calls trigger 401s.
- [x] **Safe token eviction.** Purges stored tokens immediately on invalid or revoked refresh tokens.
- [x] **Timeout safety.** 12-second abort controller prevents network calls from hanging indefinitely.

---

## 5. RECORD UPDATE

1. Mark task as `COMPLETED` in [`./TASK_LIST.md`](./TASK_LIST.md).
2. Update the **LAST UPDATE** block and append task row in [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md).
3. Refresh the component row and overall metrics in [`../PROGRESS.md`](../PROGRESS.md).
