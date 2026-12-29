# CoilGuard Firestore Security Specification

## 1. Data Invariants

1. **Identity & Role Integrity**: Users may only create their own `users/{userId}` document with `role == 'viewer'` (unless their verified email matches the bootstrap admin). Users cannot elevate their own `role` on update; only verified Admins can modify roles or grant `admins/{userId}`, and Admins cannot demote themselves.
2. **PII Isolation**: `users/{userId}` contains `email` and `displayName` and is strictly readable only by the document owner (`request.auth.uid == userId`) or an Admin (`isAdmin()`). Blanket `list` queries on `users` by non-Admins are forbidden.
3. **Workspace-Scoped Fleet Reads**: Operational fleet collections (`coilAssets`, `thresholdConfigs`, `faultAlerts`, `longitudinalSnapshots`) are readable only by registered workspace members (`exists(/users/{uid})`) or Admins (`isMemberOrAdmin()`), never by arbitrary external Firebase accounts.
4. **Referential Integrity**: `thresholdConfigs/{coilId}`, `faultAlerts/{alertId}`, and `longitudinalSnapshots/{snapshotId}` require the referenced `coilAssets/{coilId}` document to exist on creation.
5. **Immutable Server-Written Audit Trail**: `auditLogs/{logId}` allows `get`/`list` only by verified Engineers/Admins. All client `create`, `update`, and `delete` operations are permanently forbidden (`if false`); audit logs are written atomically by the backend Admin SDK.
6. **Terminal & Monotonic Thresholds**: `thresholdConfigs` enforces `0 < earlyDegradation < moderate < critical <= 1.0`, `ewmaLambda` within `[0.05, 0.5]`, and `windowSamples` in `[512, 1024, 2048]`.
7. **Alert Mutation Containment**: Engineers can only transition unacknowledged alerts to acknowledged with server timestamps and restricted `affectedKeys`. Admin overrides are also constrained to explicit mutable fields (`acknowledged`, `acknowledgedByUid`, `acknowledgedNote`, `acknowledgedAt`, `message`, `updatedAt`).
8. **Temporal Integrity & Strict Keys**: Every creation checks `createdAt == request.time` and exact `keys().hasAll(...)` / `keys().hasOnly(...)` schema matching `firebase-blueprint.json`.

## 2. Adversarial Payloads (Must All Yield `PERMISSION_DENIED`)

1. Unauthenticated read or write to any collection.
2. Verified external Firebase user without a `users/{uid}` workspace document attempting to read `coilAssets`, `thresholdConfigs`, `faultAlerts`, or `longitudinalSnapshots`.
3. Unverified email (`email_verified == false`) claiming bootstrap admin email `ksiddhartha2008@gmail.com` to read/write `admins`.
4. Self-registration in `users/{uid}` attempting `role: 'admin'` or `role: 'engineer'` from a non-admin account.
5. User updating their own `users/{uid}` document with `role: 'admin'` (privilege escalation).
6. Non-owner reading another user's `users/{otherUid}` document (PII leak).
7. Blanket `list` query on `users` by a `viewer` or `engineer`.
8. Shadow field injection (`isSuperUser: true`) on `faultAlerts` create or update.
9. Viewer role attempting to acknowledge a `faultAlert` or modify `thresholdConfigs`.
10. Admin attempting to rewrite immutable `residualScore`, `healthIndex`, or `faultMode` fields on an existing `faultAlerts/{alertId}`.
11. Any client (including Admin) attempting to create, modify, or delete `auditLogs/{logId}`.
12. Oversized `10KB` `acknowledgedNote`, invalid path ID (`../admin`), inverted thresholds, or forged past `createdAt` timestamp.
