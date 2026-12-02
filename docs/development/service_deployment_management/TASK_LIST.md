# TASK LIST: SERVICE_DEPLOYMENT_MANAGEMENT

## 1. SERVICE DETAILS

- **Service Name:** `infrastructure/deployment` & `docs/development/service_deployment_management`
- **Domain:** Cloud Infrastructure, Free-Tier Zero-Cost Hosting & Environment Lifecycle Management
- **Environment Model:**
  - **`dev`**: Localhost on developer laptop (Docker PostgreSQL, `localhost:3000 / 3001 / 3002`)
  - **`uat`**: Cloud testing environment (**Neon Serverless Postgres + Render + Vercel + PikyRider APK**)
  - **`preprod`**: Isolated cloud staging & beta testing environment
  - **`prod`**: Live production environment with custom Cloudflare domains
- **Purpose:** Centralized deployment setup, environment segregation (`UAT`, `Preprod`, `Prod`), cloud resource provisioning, and runtime orchestration across the Forginity monorepo ecosystem. Operates a 100% free serverless/managed cloud architecture leveraging Neon Serverless PostgreSQL (1 GB/project, up to 20 GB across projects), Render (Node.js/Express Microservices), Vercel (Next.js 16 Web Applications), and Expo EAS/GitHub Releases (PikyRider Mobile Distribution) with $0.00 infrastructure cost before commercial monetization.
- **Key Features & Flows:**
  - **Zero-Cost Serverless Database Architecture:** Neon managed PostgreSQL integration (`auth` and `forginity` databases migrated) with zero-copy branching (`uat`, `preprod`, `main`), automated pooling, and Drizzle ORM migration execution.
  - **Free-Tier Web Microservice Hosting:** Render Free Web Service deployments for `@services/auth` (Port 3001) and `@services/products` (Port 3002) with health monitoring (`/api/health`) and graceful cold-start handling.
  - **Edge-Accelerated Frontend Hosting:** Vercel Hobby tier integration for `@web/admin` and `@web/landing` with automated preview deployments, environment variable isolation, and global edge caching.
  - **Mobile Client Distribution:** PikyRider React Native / Expo distribution via standalone Android `.apk` builds (hosted free on GitHub Releases) and Expo Go QR preview for iOS/Android cross-platform testing.
  - **Tri-Stage Cloud Environment Lifecycle:** Dedicated runbooks across `uat` (Active testing, Target: 1 Dec 2026), `preprod` (Staging/UAT sandbox), and `prod` (Production release).
- **Tech Stack:** Neon Serverless Postgres, Render Web Services, Vercel Edge, Drizzle ORM, Docker, Cloudflare DNS & Tunnels, Expo EAS.
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 2. PROGRESSIVE TASK MATRIX

| Task ID | Task Title | Key Deliverable | Setup Runbook | Status | Target Date |
| :--- | :--- | :--- | :--- | :---: | :---: |
| `TASK-01` | UAT Environment Setup | Neon DB (`auth`, `forginity`), Render Free microservices, Vercel admin UAT, Android APK UAT build | [`UAT_SETUP.md`](./UAT_SETUP.md) | `IN_PROGRESS` | **2026-12-01** |
| `TASK-02` | Preprod / Staging Environment Setup | Neon Preprod DB branch, Render Staging services, Vercel staging domain, Internal test track | [`PREPROD_SETUP.md`](./PREPROD_SETUP.md) | `PENDING` | `Post-V1 Alpha` |
| `TASK-03` | Production Environment Setup | Neon Main DB, Custom Cloudflare domains, SSL proxies, Zero-downtime migrations, Store pipelines | [`PROD_SETUP.md`](./PROD_SETUP.md) | `PENDING` | `V1 Launch` |

---

## 3. TASK LIST

### `TASK-01`: UAT Environment Setup (`uat`)
- **Description:** Provision and configure the 100% free active cloud testing (`uat`) environment connecting Neon Serverless PostgreSQL (`auth` and `forginity` databases), Render Free Web Services for `@services/auth` and `@services/products`, Vercel for `@web/admin`, and generating the standalone UAT Android APK and Expo Go preview for PikyRider. *(Note: Local laptop development remains `dev` on localhost).*
- **Status:** `IN_PROGRESS` (Target: **1 Dec 2026**)
- **Runbook:** [`UAT_SETUP.md`](./UAT_SETUP.md)

### `TASK-02`: Pre-Production Environment Setup (`preprod`)
- **Description:** Provision an isolated staging and beta sandbox mirroring production configurations without impacting live data or active `uat` testing. Establishes Neon `preprod` zero-copy branch, Render staging services with restricted CORS, Vercel staging preview branches, and Firebase App Distribution / Google Play Internal Testing tracks for PikyRider.
- **Status:** `PENDING`
- **Runbook:** [`PREPROD_SETUP.md`](./PREPROD_SETUP.md)

### `TASK-03`: Production Environment Setup (`prod`)
- **Description:** Configure production deployment pipelines, custom domain SSL routing via Cloudflare (`admin.forginity.com`, `api.forginity.com`), automated database migrations, secret rotation procedures, and mobile app production release asset pipelines.
- **Status:** `PENDING`
- **Runbook:** [`PROD_SETUP.md`](./PROD_SETUP.md)
