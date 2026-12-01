# TASK IMPLEMENTATION GUIDE: TASK-01 - DEV ENVIRONMENT SETUP (`DEV_SETUP.md`)

- **Service:** `infrastructure/deployment` & `docs/development/service_deployment_management`
- **Status:** `IN_PROGRESS`
- **Target Completion Date:** **2026-12-01** (1 Dec 2026)
- **Task List:** [`./TASK_LIST.md`](./TASK_LIST.md)
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 1. SUMMARY & GOAL

Establish a 24/7 working, zero-cost (**$0.00/month**) development cloud environment connecting all tiers of the Forginity monorepo platform. Enables continuous testing, admin verification, and live mobile rider testing on physical devices without running local server hardware or incurring cloud hosting fees before monetization.

```mermaid
flowchart TD
    subgraph Clients [Dev Testing Clients]
        RiderPhone[Android Device / Expo Go] -->|HTTPS Requests| RenderAuth[forginity-auth-dev.onrender.com]
        AdminBrowser[Admin Staff / Desktop] -->|HTTPS| VercelAdmin[forginity-admin-dev.vercel.app]
    end

    subgraph Free_Cloud_Services [Render Free Tier - $0/mo]
        VercelAdmin -->|REST API| RenderAuth
        VercelAdmin -->|REST API| RenderProducts[forginity-products-dev.onrender.com]
        
        RenderAuth -->|Port 3001| NodeAuth[Express 5 Auth App]
        RenderProducts -->|Port 3002| NodeProducts[Express 5 Products App]
    end

    subgraph Serverless_Database [Xata Serverless Postgres - 15 GB Free]
        NodeAuth -->|Pooled TCP / SSL| XataAuthDB[(forginity-dev: auth_db)]
        NodeProducts -->|Pooled TCP / SSL| XataProdDB[(forginity-dev: products_db)]
    end
```

---

## 2. SCOPE OF CHANGES

- **Files to Create:**
  - [`render.yaml`](file:///home/vikas/Documents/forginity/render.yaml) (Render Infrastructure as Code blueprint for 1-click dev service deployment)
  - [`docs/development/service_deployment_management/DEV_SETUP.md`](file:///home/vikas/Documents/forginity/docs/development/service_deployment_management/DEV_SETUP.md)
  - [`docs/development/service_deployment_management/TASK_01_IMPLEMENTATION_GUIDE.md`](file:///home/vikas/Documents/forginity/docs/development/service_deployment_management/TASK_01_IMPLEMENTATION_GUIDE.md)
- **Files to Modify:**
  - [`docs/development/PROGRESS.md`](file:///home/vikas/Documents/forginity/docs/development/PROGRESS.md) (Register service as Priority 7, active `IN_PROGRESS`)
  - [`docs/development/SERVICES.md`](file:///home/vikas/Documents/forginity/docs/development/SERVICES.md) (Register deployment infrastructure endpoints and ports)

---

## 3. STEP-BY-STEP DEV PROVISIONING RUNBOOK

### Step 1: Database Tier — Xata Serverless PostgreSQL (15 GB Free)

1. **Create Free Account:** Sign up at [xata.io](https://xata.io) (Hobby/Free plan: 15 GB storage, unlimited serverless branches, $0/month).
2. **Create Project / Workspace:**
   - Workspace Name: `forginity`
   - Database Name: `forginity-dev`
3. **Obtain Native PostgreSQL Connection Strings:**
   - In the Xata dashboard, navigate to **Settings > PostgreSQL endpoint**.
   - Generate your secure database connection URL:
     ```text
     postgresql://[username]:[password]@[region].xata.sh/forginity-dev:[database_name]?sslmode=require
     ```
   - Two database targets are defined for service isolation:
     - Auth Database: `.../forginity-dev:auth_db?sslmode=require`
     - Products Database: `.../forginity-dev:products_db?sslmode=require`
4. **Execute Remote Migrations from Local Workspace:**
   Execute Drizzle migrations directly against the cloud database endpoints:
   ```bash
   # Migrate Auth Service
   DATABASE_URL="<XATA_AUTH_URL>" pnpm --filter @services/auth db:migrate

   # Migrate and Seed Products Service
   DATABASE_URL="<XATA_PRODUCTS_URL>" pnpm --filter @services/products db:migrate
   DATABASE_URL="<XATA_PRODUCTS_URL>" pnpm --filter @services/products db:seed
   ```

---

### Step 2: Backend Microservices Tier — Render.com ($0 Free Web Services)

Render hosts Node.js Express microservices directly from your GitHub repository on their free tier (750 free compute hours/month).

1. **Sign Up:** Log into [render.com](https://render.com) using your GitHub account.
2. **Deploy via Blueprint or Manual Web Service:**
   - **Service 1: `@services/auth`**
     - Name: `forginity-auth-dev`
     - Environment: `Node`
     - Build Command: `pnpm install && pnpm --filter @services/auth build`
     - Start Command: `node services/auth/dist/app.js` (or `pnpm --filter @services/auth start`)
     - Environment Variables (Set in Render Dashboard):
       - `PORT`: `3001`
       - `NODE_ENV`: `production`
       - `DATABASE_URL`: `<XATA_AUTH_URL>`
       - `JWT_SECRET`: `[generate random 64-char string]`
       - `REFRESH_TOKEN_SECRET`: `[generate random 64-char string]`
       - `CORS_ORIGIN`: `https://forginity-admin-dev.vercel.app,http://localhost:3000`
   - **Service 2: `@services/products`**
     - Name: `forginity-products-dev`
     - Environment: `Node`
     - Build Command: `pnpm install && pnpm --filter @services/products build`
     - Start Command: `node services/products/dist/app.js`
     - Environment Variables (Set in Render Dashboard):
       - `PORT`: `3002`
       - `NODE_ENV`: `production`
       - `DATABASE_URL`: `<XATA_PRODUCTS_URL>`
       - `CORS_ORIGIN`: `https://forginity-admin-dev.vercel.app,http://localhost:3000`
3. **Public URL Verification:**
   - Auth Service: `https://forginity-auth-dev.onrender.com/api/health` -> `{"status":"ok"}`
   - Auth Swagger Docs: `https://forginity-auth-dev.onrender.com/api/docs`
   - Products Service: `https://forginity-products-dev.onrender.com/api/health` -> `{"status":"ok"}`
   - Products Swagger Docs: `https://forginity-products-dev.onrender.com/api/docs`

> [!NOTE]
> **Free Tier Cold Starts:**
> Render free services sleep after 15 minutes of inactivity and wake up automatically on the first incoming request within 30-50 seconds. Once awake, performance is instant.

---

### Step 3: Frontend Web Tier — Vercel Free Hobby Plan ($0)

1. **Connect Repository:** Import the monorepo into [vercel.com](https://vercel.com).
2. **Configure `@web/admin` Project:**
   - Project Name: `forginity-admin-dev`
   - Framework Preset: `Next.js`
   - Root Directory: `apps/admin`
   - Build Command: (Leave default; Turborepo is auto-detected)
   - Environment Variables (Configured in Vercel Project Settings):
     - `NEXT_PUBLIC_AUTH_API_URL`: `https://forginity-auth-dev.onrender.com`
     - `NEXT_PUBLIC_API_URL`: `https://forginity-products-dev.onrender.com`
3. **Verify Deployment:**
   - Access `https://forginity-admin-dev.vercel.app/login`
   - Enter email to request OTP.
   - Verify that the network request hits `forginity-auth-dev.onrender.com` and issues session cookies.

---

### Step 4: Mobile Client Distribution — PikyRider ($0 Standalone APK & Expo Go)

#### Option A: Standalone Android Dev APK (Installable on any Android Phone)
1. In `mobile_apps/pikyrider`, assemble the release APK pointing to the Render cloud backend:
   ```bash
   cd mobile_apps/pikyrider
   EXPO_PUBLIC_AUTH_API_URL="https://forginity-auth-dev.onrender.com" ./android/gradlew assembleRelease
   ```
2. The generated APK is at:
   `mobile_apps/pikyrider/android/app/build/outputs/apk/release/app-release.apk`
3. **Distribution:** Upload this APK to a **GitHub Release** (e.g. tag `v1.0.0-dev.1`). Share the public direct download URL with riders. Riders can download and test immediately without app store reviews or fees.

#### Option B: Expo Go Public Live Testing (iOS & Android)
1. Run Expo tunnel from your workstation:
   ```bash
   cd mobile_apps/pikyrider
   EXPO_PUBLIC_AUTH_API_URL="https://forginity-auth-dev.onrender.com" npx expo start --tunnel
   ```
2. Share the generated QR code or `exp://` link. Testers open the free **Expo Go** app on iOS or Android, scan the code, and test live with real-time reload.

---

## 4. VERIFICATION & SMOKE TEST SUITE

Execute verification against the running cloud stack:

1. **Database Health Ping:**
   ```bash
   curl -I https://forginity-auth-dev.onrender.com/api/health
   # Expected: HTTP/1.1 200 OK
   curl -I https://forginity-products-dev.onrender.com/api/health
   # Expected: HTTP/1.1 200 OK
   ```

2. **Swagger Docs Availability:**
   - Navigate to `https://forginity-auth-dev.onrender.com/api/docs`
   - Verify all 10 auth endpoints are interactive.
   - Navigate to `https://forginity-products-dev.onrender.com/api/docs`
   - Verify product CRUD and maintenance endpoints.

3. **End-to-End Auth Handshake:**
   - Open `https://forginity-admin-dev.vercel.app/login`
   - Submit admin email address.
   - Confirm OTP dispatch and login session redirect to `/`.

---

## 5. SECURITY & GUARDRAILS

- [ ] **No `.env` files touched:** Never inspect, edit, or commit local `.env` files. Secrets are provided strictly via cloud dashboard settings.
- [ ] **Cross-Origin Resource Sharing (CORS):** Backend CORS origins strictly locked to Vercel dev domain and local test ports.
- [ ] **Database Connection Security:** SSL mode enforced (`sslmode=require`) on all Xata connection strings.
- [ ] **Cookie Security:** Auth session cookies marked `HttpOnly`, `SameSite=Lax`, and `Secure` over HTTPS.
