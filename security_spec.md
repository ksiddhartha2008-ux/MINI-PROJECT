# CoilGuard Firestore Security Specification

## 1. Data Invariants

1. **Identity & Role Integrity**: Users may only create their own `users/{userId}` document with `role == 'viewer'` (unless their verified email matches the bootstrap admin). Users cannot elevate their own `role` on update; only verified Admins can modify roles or grant `admins/{userId}`.
2. **PII Isolation**: `users/{userId}` contains `email` and `displayName` and is strictly readable only by the document owner (`request.auth.uid == userId`) or an Admin (`isAdmin()`). Blanket `list` queries on `users` by non-Admins are forbidden.
3. **Referential Integrity**: `thresholdConfigs/{coilId}`, `faultAlerts/{alertId}`, `longitudinalSnapshots/{snapshotId}`, and `auditLogs/{logId}` require the referenced `coilAssets/{coilId}` document to exist.
4. **Immutable Audit Trail**: `auditLogs/{logId}` allows `create` only by verified Engineers/Admins where `actorUid == request.auth.uid` and `createdAt == request.time`. `update` and `delete` are permanently forbidden (`if false`).
5. **Terminal & Monotonic Thresholds**: `thresholdConfigs` enforces `0 < earlyDegradation < moderate < critical <= 1.0` and `ewmaLambda` within `[0.05, 0.5]`.
6. **Temporal Integrity & Strict Keys**: Every creation checks `createdAt == request.time` and exact `keys().hasAll(...)` / `keys().hasOnly(...)` schema matching `firebase-blueprint.json`.

## 2. Dirty Dozen Adversarial Payloads (Must All Yield `PERMISSION_DENIED`)

1. Unauthenticated read or write to `users/{uid}` or `faultAlerts/{alertId}`.
2. Unverified email (`email_verified == false`) claiming bootstrap admin email `ksiddhartha2008@gmail.com` to read/write `admins`.
3. Self-registration in `users/{uid}` attempting `role: 'admin'` or `role: 'engineer'` from a non-admin account.
4. User updating their own `users/{uid}` document with `role: 'admin'` (privilege escalation).
5. Non-owner reading another user's `users/{otherUid}` document (PII leak).
6. Blanket `list` query on `users` by a `viewer` or `engineer`.
7. Shadow field injection (`isSuperUser: true`) on `faultAlerts` create or update.
8. Viewer role attempting to acknowledge a `faultAlert` or modify `thresholdConfigs`.
9. Forged `actorUid` (`actorUid: 'other-uid'`) when creating an `auditLogs` entry.
10. Modifying or deleting an existing `auditLogs/{logId}` entry (audit tampering).
11. Oversized `10KB` `acknowledgedNote` or invalid path ID (`../admin` or 200-char ID) on `faultAlerts`.
12. Inverted threshold payload (`earlyDegradation: 0.9, critical: 0.2`) or forged past `createdAt` timestamp on `thresholdConfigs`.
