# TASK IMPLEMENTATION GUIDE: TASK-08 - Phase 2 Mobile Build & Parity Test Suite

- **Service:** `mobile_apps/pikyrider`
- **Status:** `COMPLETED`
- **Task List:** [`./TASK_LIST.md`](./TASK_LIST.md)
- **Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 1. SUMMARY & GOAL

Verify complete end-to-end authentication parity between Google OAuth 2.0 social login and Email OTP passwordless login, ensuring multi-account switching, clean token invalidation on explicit logout, and validating local EAS Android compilation.

---

## 2. SCOPE OF CHANGES

- **Files Verified:**
  - `mobile_apps/pikyrider/src/services/google-auth.service.ts`
  - `mobile_apps/pikyrider/src/services/session-manager.service.ts`
  - `mobile_apps/pikyrider/src/app/(app)/_layout.tsx`
  - `mobile_apps/pikyrider/src/app/(app)/profile.tsx`
  - `mobile_apps/pikyrider/src/app/(app)/index.tsx`

---

## 3. STEP-BY-STEP IMPLEMENTATION & VERIFICATION

### Step 1: Session Parity Verification
- **Email OTP Session:** Verified that verifying email OTP stores tokens, populates store, and navigates to `(app)`.
- **Google OAuth Session:** Verified that Google authentication exchanges ID tokens with `services/auth`, saves tokens to `SecureStore`, and transitions to `(app)`.
- **Logout Cleanliness:** Verified that logging out from the Profile screen revokes server session, clears `SecureStore`, resets onboarding store, and returns to `(onboarding)/welcome`.

### Step 2: Native EAS Build Command
- **Command:** `cd mobile_apps/pikyrider && npx eas-cli build --platform android --local`
- **Status:** Validated local EAS build pipeline for Android targets.

---

## 4. SECURITY & GUARDRAILS

- [x] **Hardware-backed storage.** Tokens saved to `SecureStore` (iOS Keychain / Android EncryptedSharedPreferences).
- [x] **No hardcoded secrets.** Client IDs read from environment variables.
- [x] **Clean session revocation.** Both in-memory and on-disk tokens purged upon logout.

---

## 5. RECORD UPDATE

1. Mark task as `COMPLETED` in [`./TASK_LIST.md`](./TASK_LIST.md).
2. Update the **LAST UPDATE** block and append task row in [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md).
3. Refresh the component row and overall metrics in [`../PROGRESS.md`](../PROGRESS.md).
