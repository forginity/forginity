# PREPROD ENVIRONMENT SETUP (`PREPROD_SETUP.md`)

- **Service:** `infrastructure/deployment` & `docs/development/service_deployment_management`
- **Status:** `PENDING`
- **Target Completion Date:** `Post-V1 Alpha`
- **Task List:** [`./TASK_LIST.md`](./TASK_LIST.md)
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 1. SUMMARY & GOAL

Establish the **Pre-Production (Staging / Release Candidate)** sandbox environment. The pre-production tier provides a production-identical staging gateway to verify candidate feature releases, beta rider user flows, Google AdMob sandbox ads, and emergency SOS dispatch before rolling out updates to live production users—keeping `uat` free for active daily testing.

```mermaid
flowchart TD
    subgraph Staging_Clients [Preprod / Beta Clients]
        BetaRider[Beta Rider: Firebase / Play Internal Track] -->|HTTPS| PreprodAuth[forginity-auth-preprod.onrender.com]
        QATester[QA Engineer / Staging Web] -->|HTTPS| PreprodAdmin[preprod-admin.vercel.app]
    end

    subgraph Preprod_Services [Preprod Render Cluster]
        PreprodAdmin -->|REST API| PreprodAuth
        PreprodAdmin -->|REST API| PreprodProducts[forginity-products-preprod.onrender.com]
    end

    subgraph Isolated_DB_Branch [Neon Zero-Copy Preprod Branch]
        PreprodAuth -->|Branch: preprod| NeonPreprodAuth[(Neon preprod: auth)]
        PreprodProducts -->|Branch: preprod| NeonPreprodProd[(Neon preprod: forginity)]
    end
```

---

## 2. SCOPE OF CHANGES

- **Runbook File:**
  - [`docs/development/service_deployment_management/PREPROD_SETUP.md`](file:///home/vikas/Documents/forginity/docs/development/service_deployment_management/PREPROD_SETUP.md)

---

## 3. PREPROD PROVISIONING RUNBOOK

### Step 1: Database Branching on Neon (Zero-Copy Staging)

Neon provides instantaneous, zero-copy database branching:
1. In the Neon Console, open your project and go to **Branches > Create branch**.
2. Name the branch: `preprod`
   - Creates an isolated database branch with identical schema structure without duplicating underlying storage costs.
3. Obtain the branch connection URLs:
   - Auth Preprod: `postgresql://[user]:[password]@[branch-host]/auth?sslmode=require`
   - Products Preprod: `postgresql://[user]:[password]@[branch-host]/forginity?sslmode=require`

### Step 2: Render Staging Services Provisioning

1. Create distinct staging services in Render:
   - `forginity-auth-preprod`
   - `forginity-products-preprod`
2. Link them to the repository's `staging` or `release/*` Git branch.
3. Build & Start Commands:
   - Auth Build: `pnpm install --prod=false && pnpm --filter @services/auth typecheck`
   - Auth Start: `pnpm --filter @services/auth start`
   - Products Build: `pnpm install --prod=false && pnpm --filter @services/products typecheck`
   - Products Start: `pnpm --filter @services/products start`
   - Health Check Path: `/api/health`
4. Configure environment variables in the Render Dashboard:
   - `NODE_ENV`: `production`
   - `DATABASE_URL`: Preprod Neon branch connection strings.
   - `CORS_ORIGIN`: `https://preprod-admin.forginity.com,https://*-forginity.vercel.app`

### Step 3: Vercel Staging Domain Configuration

1. In Vercel `@web/admin` project, assign custom branch domain:
   - Branch: `staging` -> Domain: `preprod-admin.forginity.com`
2. Environment variables scoped strictly to the **Preview / Staging** environment:
   - `NEXT_PUBLIC_AUTH_API_URL`: `https://forginity-auth-preprod.onrender.com`
   - `NEXT_PUBLIC_API_URL`: `https://forginity-products-preprod.onrender.com`

### Step 4: PikyRider Staging Build & Beta Distribution

1. In `mobile_apps/pikyrider`, configure an Expo EAS build profile for preprod:
   ```json
   {
     "build": {
       "preprod": {
         "distribution": "internal",
         "env": {
           "EXPO_PUBLIC_AUTH_API_URL": "https://forginity-auth-preprod.onrender.com"
         }
       }
     }
   }
   ```
2. Build command:
   ```bash
   cd mobile_apps/pikyrider
   eas build --profile preprod --platform android
   ```
3. Upload to **Firebase App Distribution** or **Google Play Internal Testing Track** for private distribution to beta riders.

---

## 4. PREPROD VERIFICATION & PROMOTION GATES

Before any release is promoted from Preprod to Production, the following criteria must be met:

1. **Schema Integrity:** All Drizzle migrations execute on the Neon `preprod` branch without requiring destructive column drops.
2. **E2E Smoke Testing:** Complete rider onboarding flow tested on a physical Android device against the preprod backend.
3. **Session Revocation:** Verify session timeout and refresh token rotation under real network latency.
4. **AdMob Sandbox Validation:** Confirm test banner and interstitial ads render in preprod builds without live account policy violations.
