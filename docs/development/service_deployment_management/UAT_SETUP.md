# UAT ENVIRONMENT SETUP (`UAT_SETUP.md`)

- **Service:** `infrastructure/deployment` & `docs/development/service_deployment_management`
- **Status:** `IN_PROGRESS`
- **Environment Model:**
  - `dev` = Localhost on developer laptop (Docker PostgreSQL, `localhost:3000 / 3001 / 3002`)
  - **`uat`** = Cloud testing environment (**Neon Serverless Postgres + Render + Vercel + PikyRider APK**)
- **Task List:** [`./TASK_LIST.md`](./TASK_LIST.md)
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 1. SUMMARY & GOAL

Establish a 24/7 working, zero-cost (**$0.00/month**) **UAT (User Acceptance Testing)** cloud environment connecting all tiers of the Forginity monorepo platform. Enables remote testing, admin portal verification, and live mobile rider testing on physical devices without running local server hardware or incurring cloud hosting fees before monetization.

### UAT Service & Endpoint Registry

| Service / Resource | Monorepo Package | Provider | Public URL / Endpoint | Health / Docs | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`forginity-db`** | `services/auth` & `services/products` | **Neon.tech** (Free Serverless Postgres) | Neon Project `forginity-db` (`auth` & `forginity` DBs) — *Connection via `DATABASE_URL` secret* | `sslmode=require` | `ACTIVE` |
| **`forginity-auth-uat`** | `@services/auth` (`services/auth`) | **Render** (Free Web Service) | `https://forginity-auth-uat.onrender.com` | [`/api/health`](https://forginity-auth-uat.onrender.com/api/health) · [`/api/docs`](https://forginity-auth-uat.onrender.com/api/docs) | `ACTIVE` |
| **`forginity-products-uat`** | `@services/products` (`services/products`) | **Render** (Free Web Service) | `https://forginity-products-uat.onrender.com` | [`/api/health`](https://forginity-products-uat.onrender.com/api/health) · [`/api/docs`](https://forginity-products-uat.onrender.com/api/docs) | `ACTIVE` |
| **`forginity-admin-uat`** | `@web/admin` (`apps/admin`) | **Vercel** (Free Hobby) | `https://forginity.vercel.app` | [`/`](https://forginity.vercel.app) · [`/login`](https://forginity.vercel.app/login) | `ACTIVE` |
| **`pikyrider-uat`** | `pikyrider` (`mobile_apps/pikyrider`) | **GitHub Releases / Expo Go** | Android `.apk` Release / Expo Go Tunnel | N/A | `PENDING` |

```mermaid
flowchart TD
    subgraph Clients [UAT Testing Clients]
        RiderPhone[Android Device / Expo Go] -->|HTTPS Requests| RenderAuth[forginity-auth-uat.onrender.com]
        AdminBrowser[Admin Staff / Testers] -->|HTTPS| VercelAdmin[forginity.vercel.app]
    end

    subgraph Free_Cloud_Services [Render Free Tier - $0/mo]
        VercelAdmin -->|REST API| RenderAuth
        VercelAdmin -->|REST API| RenderProducts[forginity-products-uat.onrender.com]
        
        RenderAuth -->|Port 3001| NodeAuth[Express 5 Auth App]
        RenderProducts -->|Port 3002| NodeProducts[Express 5 Products App]
    end

    subgraph Serverless_Database [Neon Serverless Postgres - Free Tier]
        NodeAuth -->|Pooled TCP / SSL| NeonAuthDB[(Neon: auth)]
        NodeProducts -->|Pooled TCP / SSL| NeonProdDB[(Neon: forginity)]
    end
```

---

## 2. SCOPE OF CHANGES

- **Files to Create / Maintain:**
  - [`docs/development/service_deployment_management/UAT_SETUP.md`](file:///home/vikas/Documents/forginity/docs/development/service_deployment_management/UAT_SETUP.md)
- **Files Modified:**
  - [`services/auth/package.json`](file:///home/vikas/Documents/forginity/services/auth/package.json) (`uat`, `start:uat`, `db:migrate:uat`, `db:seed:uat` scripts)
  - [`services/products/package.json`](file:///home/vikas/Documents/forginity/services/products/package.json) (`uat`, `start:uat`, `db:migrate:uat`, `db:seed:uat` scripts)
  - [`docs/development/PROGRESS.md`](file:///home/vikas/Documents/forginity/docs/development/PROGRESS.md)
  - [`docs/development/SERVICES.md`](file:///home/vikas/Documents/forginity/docs/development/SERVICES.md)

---

## 3. STEP-BY-STEP UAT PROVISIONING RUNBOOK

### Step 1: Database Tier — Neon Serverless PostgreSQL ($0) — ✅ COMPLETED

1. **Provision Neon Project:** Free serverless PostgreSQL at [neon.tech](https://neon.tech) (1 GB/project, up to 20 GB across projects, zero-copy branching).
2. **Databases, Migrations & Seed Status:**
   - Auth tables migrated (`auth` database) — ✅ Done.
   - Products tables migrated (`forginity` database) — ✅ Done.
   - Products initial seed applied (`db:seed:uat`) — ✅ Done.
3. **Local UAT Testing & Seeding via `.env.uat`:**
   Both microservices include UAT scripts loading `.env.uat` via `DOTENV_CONFIG_PATH=.env.uat`:
   ```bash
   # Run migrations against Neon UAT
   pnpm --filter @services/auth db:migrate:uat
   pnpm --filter @services/products db:migrate:uat

   # Seed initial products into Neon UAT (run once)
   pnpm --filter @services/products db:seed:uat

   # Start services locally pointed at Neon UAT DB
   pnpm --filter @services/auth uat
   pnpm --filter @services/products uat
   ```

---

### Step 2: Backend Microservices Tier — Render.com ($0 Free Web Services) — ✅ COMPLETED

Render hosts Node.js Express microservices directly from your GitHub repository on their free tier (750 free compute hours/month).

> [!IMPORTANT]
> Both `@services/auth` and `@services/products` use `"noEmit": true` in `tsconfig.json` and run directly via `tsx src/app.ts` (`pnpm --filter ... start`). Because `NODE_ENV=production` skips `devDependencies` during `pnpm install`, the Render Build Command **must include `--prod=false`** so `tsx` and TypeScript are installed.

1. **Sign Up / Connect Repo:** Log into [render.com](https://render.com) with GitHub and authorize the `forginity` repository.
2. **Deploy Service 1 (`@services/auth`):**
   - **Name:** `forginity-auth-uat`
   - **Runtime:** `Node`
   - **Branch:** `main`
   - **Build Command:** `pnpm install --frozen-lockfile --prod=false --filter @services/auth... && pnpm --filter @services/auth build`
   - **Start Command:** `pnpm --filter @services/auth start`
   - **Health Check Path:** `/api/health`
   - **Environment Variables (Render Dashboard):**
     - `PORT`: `3001`
     - `NODE_ENV`: `production`
     - `DATABASE_URL`: `<NEON_AUTH_CONNECTION_STRING>`
     - `JWT_SECRET`: `[64-char random secret]`
     - `REFRESH_TOKEN_SECRET`: `[64-char random secret]`
     - `CORS_ORIGIN`: `https://forginity.vercel.app,http://localhost:3000`
     - `RESEND_API_KEY`: *(optional — if omitted, OTP codes print directly in Render Logs via `ConsoleOtpTransport`)*
3. **Deploy Service 2 (`@services/products`):**
   - **Name:** `forginity-products-uat`
   - **Runtime:** `Node`
   - **Branch:** `main`
   - **Build Command:** `pnpm install --frozen-lockfile --prod=false --filter @services/products... && pnpm --filter @services/products build`
   - **Start Command:** `pnpm --filter @services/products start`
   - **Health Check Path:** `/api/health`
   - **Environment Variables (Render Dashboard):**
     - `PORT`: `3002`
     - `NODE_ENV`: `production`
     - `DATABASE_URL`: `<NEON_PRODUCTS_CONNECTION_STRING>`
     - `CORS_ORIGIN`: `https://forginity.vercel.app,http://localhost:3000`
4. **Public URL Verification:**
   - Auth Health: `https://forginity-auth-uat.onrender.com/api/health` -> `{"status":"ok"}`
   - Auth Swagger: `https://forginity-auth-uat.onrender.com/api/docs`
   - Products Health: `https://forginity-products-uat.onrender.com/api/health` -> `{"status":"ok"}`
   - Products Swagger: `https://forginity-products-uat.onrender.com/api/docs`

> [!NOTE]
> **Free Tier Cold Starts:**
> Render free web services spin down after 15 minutes of inactivity and wake automatically on the first request within 30–50 seconds.

---

### Step 3: Frontend Web Tier — Vercel Free Hobby Plan ($0) — ✅ COMPLETED

1. **Connect Repository:** Import the `forginity` monorepo into [vercel.com](https://vercel.com).
2. **Configure `@web/admin` Project:**
   - **Project Name:** `forginity` (`https://forginity.vercel.app`)
   - **Framework Preset:** `Next.js`
   - **Root Directory:** `apps/admin`
   - **Install Command (Override):** `cd ../.. && pnpm install --frozen-lockfile --filter @web/admin...`
   - **Build Command:** `next build`
   - **Environment Variables (Vercel Project Settings — Visibility: Config):**
     - `NEXT_PUBLIC_AUTH_API_URL`: `https://forginity-auth-uat.onrender.com`
     - `NEXT_PUBLIC_API_URL`: `https://forginity-products-uat.onrender.com`
3. **Update Backend CORS:**
   - Add `https://forginity.vercel.app,http://localhost:3000` to `CORS_ORIGIN` on both Render services so cross-origin cookies (`SameSite=None; Secure`) and API calls succeed.
4. **Verify Deployment:**
   - Open `https://forginity.vercel.app/login`
   - Enter an email to initiate OTP, read the OTP from Render Logs (or email if Resend is set), and verify login redirects to `/`.

---

### Step 4: Mobile Client Distribution — PikyRider ($0 Standalone APK & Expo Go)

#### Option A: Standalone Android UAT APK (Installable on any Android Phone)
1. In `mobile_apps/pikyrider`, build the APK pointing to the Render UAT Auth URL:
   ```bash
   cd mobile_apps/pikyrider
   EXPO_PUBLIC_AUTH_API_URL="https://forginity-auth-uat.onrender.com" ./android/gradlew assembleRelease
   ```
2. Output artifact:
   `mobile_apps/pikyrider/android/app/build/outputs/apk/release/app-release.apk`
3. **Distribution:** Upload `app-release.apk` to a **GitHub Release** (e.g. tag `v1.0.0-uat.1`) or Google Drive and share the direct download link with testers.

#### Option B: Expo Go Public Live Testing (iOS & Android)
1. Run Expo tunnel from your workstation:
   ```bash
   cd mobile_apps/pikyrider
   EXPO_PUBLIC_AUTH_API_URL="https://forginity-auth-uat.onrender.com" npx expo start --tunnel
   ```
2. Testers scan the QR code using the free **Expo Go** app (no Apple Developer $99 fee needed).

---

## 4. VERIFICATION & SMOKE TEST SUITE

1. **Database Health Ping:**
   ```bash
   curl -i https://forginity-auth-uat.onrender.com/api/health
   curl -i https://forginity-products-uat.onrender.com/api/health
   ```
2. **Swagger Docs Availability:**
   - Open `https://forginity-auth-uat.onrender.com/api/docs`
   - Open `https://forginity-products-uat.onrender.com/api/docs`
3. **End-to-End Auth & Products Smoke Test:**
   - Log into `https://forginity.vercel.app/login` via Email + OTP.
   - Verify products load from Neon UAT and users appear in the Users directory.

---

## 5. SECURITY & GUARDRAILS

- [ ] **No `.env` files committed:** Never inspect, edit, or commit `.env*` files. Secrets live strictly in Render and Vercel dashboards.
- [ ] **CORS Whitelisting:** `CORS_ORIGIN` locked to the Vercel UAT domain and `http://localhost:3000`.
- [ ] **SSL Connections:** `sslmode=require` enforced on all Neon connection strings.
- [ ] **Cross-Site Cookie Security:** `refreshToken` cookie uses `httpOnly: true`, `secure: true`, `sameSite: "none"` in production mode.
