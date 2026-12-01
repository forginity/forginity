# TASK IMPLEMENTATION GUIDE: TASK-01 - DEV ENVIRONMENT SETUP

- **Service:** `infrastructure/deployment` & `docs/development/service_deployment_management`
- **Status:** `IN_PROGRESS`
- **Target Completion Date:** **2026-12-01** (1 Dec 2026)
- **Primary Setup Runbook:** [`./DEV_SETUP.md`](./DEV_SETUP.md)
- **Task List:** [`./TASK_LIST.md`](./TASK_LIST.md)
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 1. SUMMARY & GOAL

Establish the 24/7 working zero-cost (**$0.00/month**) development cloud environment connecting Xata Serverless PostgreSQL (15 GB Free), Render Free Web Services (`@services/auth` & `@services/products`), Vercel (`@web/admin`), and mobile distribution (Standalone Android Dev APK & Expo Go) with zero server purchase costs.

> **Note:** For the complete, detailed step-by-step setup runbook, architecture diagrams, and smoke test instructions, see:
> **[`DEV_SETUP.md`](./DEV_SETUP.md)**

---

## 2. SCOPE OF CHANGES

- **Files to Create:**
  - [`render.yaml`](file:///home/vikas/Documents/forginity/render.yaml)
  - [`docs/development/service_deployment_management/DEV_SETUP.md`](file:///home/vikas/Documents/forginity/docs/development/service_deployment_management/DEV_SETUP.md)
  - [`docs/development/service_deployment_management/TASK_01_IMPLEMENTATION_GUIDE.md`](file:///home/vikas/Documents/forginity/docs/development/service_deployment_management/TASK_01_IMPLEMENTATION_GUIDE.md)
- **Files to Modify:**
  - [`docs/development/PROGRESS.md`](file:///home/vikas/Documents/forginity/docs/development/PROGRESS.md)
  - [`docs/development/SERVICES.md`](file:///home/vikas/Documents/forginity/docs/development/SERVICES.md)

---

## 3. KEY ARCHITECTURAL DELIVERABLES

1. **Xata Serverless Database Provisioning:** 15 GB native PostgreSQL workspace `forginity-dev` with isolated `auth_db` and `products_db` instances.
2. **Render Microservice Blueprints:** Free tier web services for Auth (3001) and Products (3002).
3. **Vercel Web Admin Preview:** Connected to Render public API URLs with strict CORS and Cookie handling.
4. **PikyRider Mobile Distribution:** Build standalone Android `.apk` via Gradle and share via GitHub Releases.

---

## 4. VERIFICATION COMMANDS

```bash
# Verify build passes across all packages
pnpm build

# Verify type safety
pnpm --filter @services/auth typecheck
pnpm --filter @services/products typecheck
pnpm --filter @web/admin typecheck

# Verify test suites
pnpm --filter @services/auth test
pnpm --filter @services/products test
```

---

## 5. SECURITY & GUARDRAILS

- [ ] Zero `.env` files touched or committed.
- [ ] Secrets injected exclusively via cloud provider settings dashboards.
- [ ] Drizzle migrations executed over TLS/SSL (`sslmode=require`).
