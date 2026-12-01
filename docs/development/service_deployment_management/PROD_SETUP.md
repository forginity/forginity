# TASK IMPLEMENTATION GUIDE: TASK-03 - PROD ENVIRONMENT SETUP (`PROD_SETUP.md`)

- **Service:** `infrastructure/deployment` & `docs/development/service_deployment_management`
- **Status:** `PENDING`
- **Target Completion Date:** `V1 Launch`
- **Task List:** [`./TASK_LIST.md`](./TASK_LIST.md)
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 1. SUMMARY & GOAL

Establish the **Live Production** environment supporting public riders, paying subscribers, and administrative operators across the Forginity monorepo platform. Implements production-grade SSL edge termination via Cloudflare DNS, high-availability Xata PostgreSQL storage, custom domain routing, automated zero-downtime schema migrations, and public app store release pipelines.

```mermaid
flowchart TD
    subgraph Edge_Gateway [Cloudflare Edge & DNS]
        Riders[Public Riders / App] -->|api.forginity.com| CFEdge[Cloudflare SSL Edge Proxy]
        Admins[Staff / Operators] -->|admin.forginity.com| CFEdge
        Visitors[Public Web Visitors] -->|forginity.com| CFEdge
    end

    subgraph Production_Frontends [Vercel Global Edge]
        CFEdge -->|DNS CNAME| VercelAdmin[admin.forginity.com]
        CFEdge -->|DNS CNAME| VercelLanding[forginity.com]
    end

    subgraph Production_Services [Render Production Cluster / Hetzner]
        CFEdge -->|Reverse Proxy / Route| ProdAuth[Auth Service: 3001]
        CFEdge -->|Reverse Proxy / Route| ProdProducts[Products Service: 3002]
    end

    subgraph Production_Storage [Xata Production Tier / Cloudflare R2]
        ProdAuth -->|Pooled TCP / SSL| XataProdAuth[(Xata Main: auth_db)]
        ProdProducts -->|Pooled TCP / SSL| XataProdProd[(Xata Main: products_db)]
        ProdAuth -.->|Object Storage| CFR2[(Cloudflare R2: Media/Avatars)]
    end
```

---

## 2. SCOPE OF CHANGES

- **Files to Create:**
  - [`docs/development/service_deployment_management/PROD_SETUP.md`](file:///home/vikas/Documents/forginity/docs/development/service_deployment_management/PROD_SETUP.md)
  - [`docs/development/service_deployment_management/TASK_03_IMPLEMENTATION_GUIDE.md`](file:///home/vikas/Documents/forginity/docs/development/service_deployment_management/TASK_03_IMPLEMENTATION_GUIDE.md)

---

## 3. PRODUCTION PROVISIONING RUNBOOK

### Step 1: Edge Gateway & Custom Domains via Cloudflare

Cloudflare provides free SSL/TLS termination, DDoS protection, and global DNS routing for `forginity.com`:

| Hostname | Type | Target | Purpose |
| :--- | :---: | :--- | :--- |
| `forginity.com` | `CNAME` | `cname.vercel-dns.com` | Public Marketing Landing Page (`apps/web`) |
| `admin.forginity.com` | `CNAME` | `cname.vercel-dns.com` | Forginity Admin Back-Office (`apps/admin`) |
| `api.forginity.com` | `CNAME` | Render custom domain or Nginx ingress | Unified API Gateway routing `/api/auth` and `/api/products` |

### Step 2: Production Database Tier — Xata Main Branch

1. **Production Branching & High Availability:**
   - Database: `forginity` workspace, branch `main`.
   - Automated point-in-time recovery and snapshot backups enabled.
   - Separate isolated production schemas:
     - Auth: `auth_db`
     - Products: `products_db`
2. **Zero-Downtime Migration Execution:**
   - Migrations are executed in CI/CD before container deployment:
     ```bash
     DATABASE_URL="<XATA_PROD_AUTH_URL>" pnpm --filter @services/auth db:migrate
     DATABASE_URL="<XATA_PROD_PRODUCTS_URL>" pnpm --filter @services/products db:migrate
     ```
   - Rules: Backward-compatible schema migrations only. Never drop columns or tables in active use without a two-phase rollout.

### Step 3: Production Microservices Tier

1. **Deployment Options:**
   - **Phase 1 (Zero Cost / Early Monetization):** Render Web Services running production builds linked to `main` branch.
   - **Phase 2 (Milestone January 2027):** Hetzner Cloud dedicated Linux instances running Docker Compose behind an Nginx reverse proxy gateway as traffic and revenue scale.
2. **Production Environment Variables:**
   - `NODE_ENV`: `production`
   - `PORT`: Sequential `3001`, `3002`, etc.
   - `DATABASE_URL`: Production Xata connection string with connection pooling.
   - `JWT_SECRET`: High-entropy 256-bit cryptographically secure string stored in secret manager.
   - `REFRESH_TOKEN_SECRET`: High-entropy string.
   - `CORS_ORIGIN`: `https://admin.forginity.com,https://forginity.com`

### Step 4: Production Frontend Tier via Vercel

1. Link `main` branch to Production deployments for `apps/admin` and `apps/web`.
2. Configure production custom domains in Vercel.
3. Configure production client environment variables:
   - `NEXT_PUBLIC_AUTH_API_URL`: `https://api.forginity.com` (or direct auth service domain)
   - `NEXT_PUBLIC_API_URL`: `https://api.forginity.com`

### Step 5: Mobile App Store Release Pipelines

1. **Google Play Store (Android):**
   - In `mobile_apps/pikyrider`, generate signed Android App Bundle (`.aab`):
     ```bash
     cd mobile_apps/pikyrider
     eas build --platform android --profile production
     ```
   - Submit `.aab` to Google Play Console for Open Testing / Production Track review.
2. **Apple App Store (iOS):**
   - Generate signed `.ipa` via EAS Build production profile.
   - Submit to App Store Connect / TestFlight for review.

---

## 4. ROLLBACK STRATEGY & MONITORING

1. **Instant Frontend Rollback:** Vercel allows 1-click instant rollback to any prior healthy deployment without rebuilding.
2. **Microservice Rollback:** Render / Docker image rollbacks to previous stable SHA in under 60 seconds.
3. **Database Safeguards:** Xata point-in-time recovery enables reverting database state to any specific timestamp within retention limits.
4. **Health Monitoring:** Continuous uptime polling on `GET /api/health` alerting administrators via email or webhook if an outage occurs.

---

## 5. PRODUCTION SECURITY & COMPLIANCE

- [ ] **Strict HTTPS Enforcement:** Cloudflare edge enforces `Full (Strict)` SSL mode and HTTP-to-HTTPS redirects.
- [ ] **Rate Limiting:** IP-based rate limiting on sensitive auth endpoints (`/api/auth/email/initiate`, `/api/auth/email/verify`) to eliminate brute-force and OTP spam.
- [ ] **OWASP Top 10 Hardening:** Strict Zod validation on all inbound HTTP bodies; parameterized Drizzle ORM queries; no SQL injection surface.
- [ ] **Zero Environment Secrets in Code:** No `.env` files committed. Secrets managed exclusively via platform secret managers.
