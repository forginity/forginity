# TASK IMPLEMENTATION GUIDE: TASK-02 - PREPROD ENVIRONMENT SETUP (`PREPROD_SETUP.md`)

- **Service:** `infrastructure/deployment` & `docs/development/service_deployment_management`
- **Status:** `PENDING`
- **Target Completion Date:** `Post-V1 Alpha`
- **Task List:** [`./TASK_LIST.md`](./TASK_LIST.md)
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 1. SUMMARY & GOAL

Establish the **Pre-Production (Staging / UAT)** sandbox environment. The pre-production tier provides a production-identical staging gateway to test candidate feature releases, beta rider user flows, Google AdMob sandbox ads, and emergency SOS dispatch before rolling out updates to live production users.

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

    subgraph Isolated_DB_Branch [Xata Zero-Copy Preprod Branch]
        PreprodAuth -->|Branch: preprod| XataPreprodAuth[(forginity-preprod: auth_db)]
        PreprodProducts -->|Branch: preprod| XataPreprodProd[(forginity-preprod: products_db)]
    end
```

---

## 2. SCOPE OF CHANGES

- **Files to Create:**
  - [`docs/development/service_deployment_management/PREPROD_SETUP.md`](file:///home/vikas/Documents/forginity/docs/development/service_deployment_management/PREPROD_SETUP.md)
  - [`docs/development/service_deployment_management/TASK_02_IMPLEMENTATION_GUIDE.md`](file:///home/vikas/Documents/forginity/docs/development/service_deployment_management/TASK_02_IMPLEMENTATION_GUIDE.md)

---

## 3. PREPROD PROVISIONING RUNBOOK

### Step 1: Database Branching on Xata (Zero-Copy Staging)

Xata provides instantaneous, zero-copy database branching:
1. In the Xata dashboard, navigate to `forginity` workspace.
2. Select database `forginity-dev` and click **Create Branch**.
3. Name the branch: `preprod`
   - This creates an isolated database state with identical schema structure and clean test records, without duplicating underlying storage costs.
4. Connection URLs:
   - Auth Preprod: `postgresql://[user]:[password]@[host]/forginity:preprod:auth_db?sslmode=require`
   - Products Preprod: `postgresql://[user]:[password]@[host]/forginity:preprod:products_db?sslmode=require`

### Step 2: Render Staging Services Provisioning

1. Create distinct staging services in Render:
   - `forginity-auth-preprod`
   - `forginity-products-preprod`
2. Link them to the repository's `staging` or `release/*` Git branch.
3. Configure environment variables in the Render Dashboard:
   - `NODE_ENV`: `production`
   - `DATABASE_URL`: Preprod Xata connection strings.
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

1. **Schema Integrity:** All Drizzle migrations execute on preprod branch without requiring destructive column drops.
2. **E2E Smoke Testing:** Complete rider onboarding flow tested on a physical Android device against the preprod backend.
3. **Session Revocation:** Verify session timeout and refresh token rotation under real network latency.
4. **AdMob Sandbox Validation:** Confirm test banner and interstitial ads render in preprod builds without live account policy violations.
