# Tubora Admin Console

Separate web app (Next.js, App Router) for administering Tubora.
**Never** bundled with or linked from the Android app. Hosted on Vercel at `admin.tubora.ai`.
Shares the same Firebase project (`short-seo-app`) as the app.

## Architecture (Phase 0–1 implemented)

- **Auth:** Firebase email/password + **httpOnly session cookie** (`createSessionCookie`). Client SDK is used only to obtain an ID token at login; the cookie is the source of truth.
- **Authorization:** Firebase **custom claims** `{ admin, role, v }`. Coarse gate in middleware; fine-grained **RBAC** enforced server-side (`server/rbac`).
- **All privileged writes** go through server actions / route handlers using the **Firebase Admin SDK** (service account in a server-only env var). The browser never writes admin data.
- **Audit:** every privileged action (and every denial) writes an immutable `adminLogs` record (`server/audit/log.ts`).

```
app/login            → admin login
app/(dash)/*         → role-gated console (dashboard, users, ...)
app/api/session      → mint/clear session cookie
server/firebase-admin→ Admin SDK singleton (server only)
server/auth/session  → session cookie create/verify, force-logout epoch
server/rbac          → permission matrix + requirePermission guard
server/audit         → adminLogs writer
middleware.ts        → edge gate (must have session cookie)
```

## Roles & permissions
`super_admin` ⊃ `admin` ⊃ `moderator` ⊃ `support` (see `server/rbac/permissions.ts` for the exact matrix). Roles live in the **custom claim**, mirrored to `admins/{uid}` for display.

## Local setup
1. `npm install`
2. Copy `.env.example` → `.env.local` and fill:
   - `FIREBASE_SERVICE_ACCOUNT` — full service-account JSON (one line). **Server only.**
   - `NEXT_PUBLIC_FIREBASE_*` — web config from Firebase console.
3. `npm run dev` → http://localhost:3000

## Deploy (Vercel)
- Import the repo, set the same env vars (mark `FIREBASE_SERVICE_ACCOUNT` and `SESSION_TTL_MS` as **server** env, the `NEXT_PUBLIC_*` as plain).
- Add custom domain `admin.tubora.ai`.

## 🔑 Bootstrap the first super_admin (one-time runbook)
The `setAdminRole` callable refuses non-admin callers, so the **first** admin is set manually.

1. Create the admin's Firebase Auth account (email/password) in the Firebase console.
2. Deploy functions: from the app repo, `firebase deploy --only functions:setAdminRole`.
3. In a trusted shell with the service account, run a one-off Admin SDK script:
   ```
   admin.auth().setCustomUserClaims(UID, { admin: true, role: 'super_admin', v: 1 })
   db.collection('admins').doc(UID).set({ email, role: 'super_admin', v: 1, disabled: false })
   ```
   (or use `firebase functions:shell` with a temporary script).
4. That super_admin can now grant other roles from **Settings → Admins** (calls `setAdminRole`).
5. **Create at least two super_admins** to avoid lockout (bus factor).

## Security invariants
- Service-account key is **server-only** (never `NEXT_PUBLIC_`).
- Admin Firestore collections are **read-only** to admins via rules; **all writes** are server-side Admin SDK.
- Role changes only via `setAdminRole` (super_admin only) and are audited.
- Force-logout: bump `admins/{uid}.sessionEpoch`; older cookies are rejected.
- Enforce **MFA** on admin accounts (Firebase console / Identity Platform).
