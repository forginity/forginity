# TASK LIST: SERVICE_DEPLOYMENT_MANAGEMENT

## 1. SERVICE DETAILS

- **Service Name:** `infrastructure/deployment` & `docs/development/service_deployment_management`
- **Domain:** Cloud Infrastructure, Free-Tier Zero-Cost Hosting & Environment Lifecycle Management
- **Purpose:** Centralized deployment automation, environment segregation (Dev, Preprod, Prod), cloud resource provisioning, and runtime orchestration across the Forginity monorepo ecosystem. Operates a 100% free serverless/managed cloud architecture leveraging Xata (15 GB Serverless PostgreSQL), Render (Node.js/Express Microservices), Vercel (Next.js 16 Web Applications), and Expo EAS/GitHub Releases (PikyRider Mobile Distribution) with $0.00 infrastructure cost before commercial monetization.
- **Key Features & Flows:**
  - **Zero-Cost Serverless Database Architecture:** Xata managed PostgreSQL integration with 15 GB storage, zero-copy branching (`dev`, `preprod`, `main`), automated pooling, and Drizzle ORM migration execution.
  - **Free-Tier Web Microservice Hosting:** Render Free Web Service deployment blueprints for `@services/auth` (Port 3001) and `@services/products` (Port 3002) with health monitoring and graceful cold-start handling.
  - **Edge-Accelerated Frontend Hosting:** Vercel Hobby tier integration for `@web/admin` and `@web/landing` with automated preview deployments, environment variable isolation, and global edge caching.
  - **Mobile Client Distribution:** PikyRider React Native / Expo distribution via standalone Android `.apk` builds (hosted free on GitHub Releases) and Expo Go QR preview for iOS/Android cross-platform testing.
  - **Tri-Stage Environment Lifecycle:** Dedicated runbooks and configuration matrices across `dev` (Active iteration, Target: 1 Dec 2026), `preprod` (Staging/UAT sandbox), and `prod` (Production release).
- **Tech Stack:** Xata Serverless Postgres, Render Web Services, Vercel Edge, Drizzle ORM, Docker, Cloudflare DNS & Tunnels, Expo EAS.
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 2. PROGRESSIVE TASK MATRIX

| Task ID | Task Title | Key Deliverable | Guide Files | Status | Target Date |
| :--- | :--- | :--- | :--- | :---: | :---: |
| `TASK-01` | Dev Environment Setup | Xata Dev DB, Render Free microservices, Vercel admin preview, Android APK dev build | [`DEV_SETUP.md`](./DEV_SETUP.md) / [`TASK_01_IMPLEMENTATION_GUIDE.md`](./TASK_01_IMPLEMENTATION_GUIDE.md) | `IN_PROGRESS` | **2026-12-01** |
| `TASK-02` | Preprod / Staging Environment Setup | Xata Preprod DB branch, Render Staging services, Vercel staging domain, Internal test track | [`PREPROD_SETUP.md`](./PREPROD_SETUP.md) / [`TASK_02_IMPLEMENTATION_GUIDE.md`](./TASK_02_IMPLEMENTATION_GUIDE.md) | `PENDING` | `Post-V1 Alpha` |
| `TASK-03` | Production Environment Setup | Xata Main DB, Custom Cloudflare domains, SSL proxies, Zero-downtime migrations, Store pipelines | [`PROD_SETUP.md`](./PROD_SETUP.md) / [`TASK_03_IMPLEMENTATION_GUIDE.md`](./TASK_03_IMPLEMENTATION_GUIDE.md) | `PENDING` | `V1 Launch` |

---

## 3. TASK LIST

### `TASK-01`: Development Environment Setup (`dev`)
- **Description:** Provision and configure the 100% free active development cloud environment connecting Xata Serverless PostgreSQL (15 GB tier), Render Free Web Services for `@services/auth` and `@services/products`, Vercel for `@web/admin`, and generating the initial standalone dev Android APK and Expo Go preview for PikyRider.
- **Status:** `IN_PROGRESS` (Target: **1 Dec 2026**)
- **Guides:** [`DEV_SETUP.md`](./DEV_SETUP.md) and [`TASK_01_IMPLEMENTATION_GUIDE.md`](./TASK_01_IMPLEMENTATION_GUIDE.md)

### `TASK-02`: Pre-Production Environment Setup (`preprod`)
- **Description:** Provision an isolated staging and UAT sandbox mirroring production configurations without impacting live data or active dev branches. Establishes Xata `forginity_preprod` zero-copy branch, Render staging services with restricted CORS, Vercel staging preview branches, and Firebase App Distribution / Google Play Internal Testing tracks for PikyRider.
- **Status:** `PENDING`
- **Guides:** [`PREPROD_SETUP.md`](./PREPROD_SETUP.md) and [`TASK_02_IMPLEMENTATION_GUIDE.md`](./TASK_02_IMPLEMENTATION_GUIDE.md)

### `TASK-03`: Production Environment Setup (`prod`)
- **Description:** Configure production deployment pipelines, custom domain SSL routing via Cloudflare (`admin.forginity.com`, `api.forginity.com`), automated database migrations, secret rotation procedures, and mobile app production release asset pipelines.
- **Status:** `PENDING`
- **Guides:** [`PROD_SETUP.md`](./PROD_SETUP.md) and [`TASK_03_IMPLEMENTATION_GUIDE.md`](./TASK_03_IMPLEMENTATION_GUIDE.md)
