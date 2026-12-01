# TASK IMPLEMENTATION GUIDE: TASK-02 - PREPROD ENVIRONMENT SETUP

- **Service:** `infrastructure/deployment` & `docs/development/service_deployment_management`
- **Status:** `PENDING`
- **Target Completion Date:** `Post-V1 Alpha`
- **Primary Setup Runbook:** [`./PREPROD_SETUP.md`](./PREPROD_SETUP.md)
- **Task List:** [`./TASK_LIST.md`](./TASK_LIST.md)
- **Central Implementation Record:** [`../IMPLEMENTATION_RECORD.md`](../IMPLEMENTATION_RECORD.md)
- **Overall Progress:** [`../PROGRESS.md`](../PROGRESS.md)

---

## 1. SUMMARY & GOAL

Establish the isolated Pre-Production (Staging / UAT) environment utilizing Xata zero-copy database branching, dedicated Render staging microservices, Vercel preview environments, and private mobile distribution (Firebase App Distribution / Google Play Internal Testing) for testing releases before production deployment.

> **Note:** For the complete, detailed step-by-step setup runbook, architecture diagrams, and smoke test instructions, see:
> **[`PREPROD_SETUP.md`](./PREPROD_SETUP.md)**

---

## 2. SCOPE OF CHANGES

- **Files to Create:**
  - [`docs/development/service_deployment_management/PREPROD_SETUP.md`](file:///home/vikas/Documents/forginity/docs/development/service_deployment_management/PREPROD_SETUP.md)
  - [`docs/development/service_deployment_management/TASK_02_IMPLEMENTATION_GUIDE.md`](file:///home/vikas/Documents/forginity/docs/development/service_deployment_management/TASK_02_IMPLEMENTATION_GUIDE.md)

---

## 3. KEY ARCHITECTURAL DELIVERABLES

1. **Xata Preprod Branch:** Zero-copy database branch `preprod` with isolated connection strings for Auth and Products services.
2. **Render Staging Services:** `forginity-auth-preprod` and `forginity-products-preprod` tracking the staging branch.
3. **Vercel Staging Deployment:** Preview domain `preprod-admin.forginity.com` bound to staging environment variables.
4. **Mobile Staging Build:** EAS Internal profile generating APK/AAB for internal testing tracks.
