# TASK LIST: V2 VISION & EXPANSION ROADMAP

## 1. COMPONENT DETAILS

- **Component Name:** `docs/development/v2_vision` (Forginity Ecosystem V2 Vision)
- **Domain:** Group Riding, Paid Tier & Ad-Free Subscriptions, Payments, High-Scale Redis Mesh, Telephony, Enterprise RBAC & Observability
- **Purpose:** Authoritative roadmap for Version 2 rollout across the Forginity monorepo ecosystem. Centralizes features deferred from V1: multi-rider group touring, paid subscriptions for 100% ad-free experience, Stripe payment processing, central Redis pub/sub mesh, international SMS/WhatsApp phone OTP, and enterprise infrastructure.
- **Key Features & Flows:**
  - **Group Riding & Live Rider Radar:** Real-time rider positions over WebSockets, 6-digit group session PINs, convoy separation alerts, stall detection.
  - **Paid Premium Tier (Ad-Free):** Seamless subscription upgrade removing all Google AdMob ads, unlocking unlimited offline map packs, and host-paid group tours.
  - **Payment & Billing Service (`service_payment`):** Stripe customer mapping, subscription checkouts, webhook invoice reconciliation.
  - **Redis Infrastructure Mesh (`infra_redis_layer`):** Distributed rate limiting counters, session token revocation blacklist, Socket.IO Pub/Sub mesh.
  - **Cross-Platform E2E Automated Tests (`testing_e2e_playwright`):** Automated browser & mobile viewport test suites.
  - **Production Cloud Deployment (`deployment_hosting`):** Multi-stage Docker, Hetzner Cloud dedicated instances, Nginx reverse proxy, Cloudflare SSL.
  - **Unified International Phone OTP:** SMS & WhatsApp verification with anti-pumping fraud defense.
  - **Enterprise RBAC & Centralized Observability:** Full administrative permission checks and structured Pino JSON logging with correlation IDs.
- **Strategic Context:** V1 delivers a complete, rock-solid **Solo Rider experience with performance optimizations and free-tier Google AdMob monetization**. V2 unlocks **Group Convoy Navigation and Paid Ad-Free Subscriptions**.
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 2. PROGRESSIVE TASK MATRIX

| Task ID | Task Title | Key Deliverable | Status |
| :--- | :--- | :--- | :--- |
| `TASK-01` | Phone Number & SMS/WhatsApp OTP Flow | International E.164 phone sign-in & sign-up, SMS/WhatsApp delivery, toll-fraud protection | `PENDING` |
| `TASK-02` | End-to-End RBAC & Admin Mutation Guards | Cross-service RBAC tokens, route guards for product mutations and user moderation in Admin UI | `PENDING` |
| `TASK-03` | API Logs and Monitoring System | Structured JSON logging (Pino), `X-Correlation-Id`, Prometheus `/metrics`, Admin monitoring UI | `PENDING` |
| `TASK-04` | Unique Handle / Username Claim & Availability Engine | PostgreSQL schema migration, real-time availability check API, reserved handle blocklist | `PENDING` |
| `TASK-05` | Group Riding Suite & Live Rider Radar | Real-time rider radar over WebSockets, 6-digit group PINs, convoy separation alerts | `PENDING` |
| `TASK-06` | Paid Premium Tier & Ad-Free Experience | Stripe checkout integration, subscription webhook verification, ad suppression toggle | `PENDING` |
| `TASK-07` | Central Redis Infrastructure & Event Mesh | Redis in-memory session revocation blacklist, rate limiting counters, Socket.IO Pub/Sub mesh | `PENDING` |
| `TASK-08` | Cross-Platform End-to-End Test Suite | Playwright automated E2E test suite covering desktop web and mobile viewports | `PENDING` |
| `TASK-09` | Production Cloud Deployment & Hosting | Multi-stage Dockerfiles, Hetzner Cloud instances, Nginx reverse proxy, CI/CD pipeline | `PENDING` |

---

## 3. TASK LIST

### `TASK-01`: Phone Number & SMS/WhatsApp OTP Flow
- **Description:** Implement international telephone number authentication supporting passwordless sign-in and first-time registration with SMS and WhatsApp OTP delivery and toll-fraud spend caps.

### `TASK-02`: End-to-End RBAC & Admin Mutation Guards
- **Description:** Enforce administrative role verification on mutating product operations in `services/products` and account moderation operations in `services/auth`, with conditional action guards in `apps/admin`.

### `TASK-03`: API Logs and Monitoring System
- **Description:** Implement enterprise-grade observability across backend microservices with structured Pino JSON logging, UUIDv4 `X-Correlation-Id` request tracing, and Prometheus `/metrics` telemetry endpoints.

### `TASK-04`: Unique Handle / Username Claim & Availability Engine
- **Description:** PostgreSQL unique case-insensitive index on `username`, debounced real-time availability check API (`GET /api/auth/username/check`), and reserved system handles blocklist.

### `TASK-05`: Group Riding Suite & Live Rider Radar (Moved from V1)
- **Description:** Real-time multi-rider convoy navigation:
  - WebSocket-based bidirectional location streaming with low latency.
  - 6-digit alphanumeric group ride join codes / QR invite links.
  - Live rider radar map showing positions, speeds, and avatars of all group members.
  - Convoy separation warnings when a rider falls >500m behind the pack.

### `TASK-06`: Paid Premium Tier & Ad-Free Experience (Moved from V1)
- **Description:** Implement monetization upgrade removing all ads and enabling premium features:
  - Backend integration with Stripe Billing for monthly/annual rider subscriptions (`service_payment`).
  - Mobile entitlement check: immediately disables Google AdMob banners, interstitials, and native ads for paid subscribers.
  - Unlocks unlimited offline map region downloads and host-paid group tour creation.

### `TASK-07`: Central Redis Infrastructure & Event Mesh (Moved from V1)
- **Description:** Deploy shared Redis instance for distributed operations:
  - Token revocation blacklist for instant cross-device logout synchronization.
  - High-performance sliding-window rate limit counters across all microservices.
  - Socket.IO Redis adapter for scaling WebSocket group ride events across instances.

### `TASK-08`: Cross-Platform End-to-End Test Suite
- **Description:** Automated end-to-end regression test suite using Playwright across desktop web and mobile emulated viewports.

### `TASK-09`: Production Cloud Deployment & Hosting
- **Description:** Final production deployment pipeline:
  - Production multi-stage Dockerfiles for Next.js and Express services.
  - Hetzner Cloud dedicated Linux host provisioning.
  - Nginx reverse proxy with Cloudflare Edge SSL termination.
  - GitHub Actions zero-downtime CI/CD deployment workflow.
