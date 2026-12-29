import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  where,
  writeBatch,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  FIELD_LIMITS,
  type AuditLogRecord,
  type CoilAssetRecord,
  type FaultAlertRecord,
  type LongitudinalSnapshotRecord,
  type ThresholdConfigRecord,
  type UserRole,
} from '../shared/schemas';
import { SEED_AUDIT_LOGS } from '../data/seedFleet';

export interface AppUserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
}

export interface PaginatedResult<T> {
  items: T[];
  nextCursor: QueryDocumentSnapshot | null;
  hasMore: boolean;
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function syncUserProfile(firebaseUser: User): Promise<AppUserProfile> {
  const uid = firebaseUser.uid;
  const email = (firebaseUser.email || '').slice(0, FIELD_LIMITS.EMAIL_MAX);
  const displayName = (firebaseUser.displayName || email.split('@')[0] || 'Engineer').slice(
    0,
    FIELD_LIMITS.DISPLAY_NAME_MAX
  );
  const isBootstrap =
    firebaseUser.emailVerified && email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
  const tokenResult = await firebaseUser.getIdTokenResult();
  const claimRole = tokenResult.claims?.role;
  const validClaimRole: UserRole | null =
    claimRole === 'viewer' || claimRole === 'engineer' || claimRole === 'admin'
      ? claimRole
      : null;

  const userRef = doc(db, 'users', uid);

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      if (isBootstrap) {
        await ensureBootstrapAdminGrant(uid, email);
      }
      const docRole = (data.role as UserRole) || 'viewer';
      return {
        uid,
        displayName: String(data.displayName || displayName),
        email: String(data.email || email),
        role: isBootstrap ? 'admin' : validClaimRole ?? docRole,
      };
    }

    const assignedRole: UserRole = isBootstrap ? 'admin' : 'viewer';
    const userPayload = {
      uid,
      displayName,
      email,
      role: assignedRole,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (isBootstrap) {
      // Atomically create both the bootstrap admin user profile and admin sentinel document
      const batch = writeBatch(db);
      batch.set(userRef, userPayload);
      batch.set(doc(db, 'admins', uid), {
        uid,
        email,
        grantedBy: uid,
        createdAt: serverTimestamp(),
      });
      await batch.commit();
    } else {
      await setDoc(userRef, userPayload);
    }

    return { uid, displayName, email, role: assignedRole };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

async function ensureBootstrapAdminGrant(uid: string, email: string): Promise<void> {
  const adminRef = doc(db, 'admins', uid);
  try {
    const snap = await getDoc(adminRef);
    if (!snap.exists()) {
      await setDoc(adminRef, {
        uid,
        email,
        grantedBy: uid,
        createdAt: serverTimestamp(),
      });
    }
  } catch {
    // Bootstrap admin email rule grants access regardless of sentinel creation race
  }
}

export function subscribeCoilAssets(
  onData: (coils: CoilAssetRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(collection(db, 'coilAssets'), limit(25));
  return onSnapshot(
    q,
    (snapshot) => {
      const coils: CoilAssetRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          coilId: String(data.coilId),
          name: String(data.name),
          scannerModel: String(data.scannerModel),
          coilAxisModel: String(data.coilAxisModel),
          fieldStrengthTesla: Number(data.fieldStrengthTesla),
          location: String(data.location),
          activeModelVersion: String(data.activeModelVersion),
          status: data.status,
          latestHealthIndex: Number(data.latestHealthIndex),
          latestResidual: Number(data.latestResidual),
          ownerUid: String(data.ownerUid),
        };
      });
      onData(coils);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, 'coilAssets');
    }
  );
}

export function subscribeFaultAlerts(
  onData: (alerts: FaultAlertRecord[]) => void,
  onError?: (err: Error) => void,
  maxItems = 30
): () => void {
  const safeLimit = Math.min(Math.max(1, maxItems), 100);
  const q = query(
    collection(db, 'faultAlerts'),
    orderBy('createdAt', 'desc'),
    orderBy(documentId(), 'desc'),
    limit(safeLimit)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const alerts: FaultAlertRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          alertId: String(data.alertId),
          coilId: String(data.coilId),
          axis: data.axis,
          severity: data.severity,
          faultMode: data.faultMode,
          residualScore: Number(data.residualScore),
          healthIndex: Number(data.healthIndex),
          message: String(data.message),
          acknowledged: Boolean(data.acknowledged),
          acknowledgedByUid: data.acknowledgedByUid ? String(data.acknowledgedByUid) : null,
          acknowledgedNote: data.acknowledgedNote ? String(data.acknowledgedNote) : null,
          createdByUid: String(data.createdByUid),
          createdAtIso: toIsoString(data.createdAt),
        };
      });
      onData(alerts);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, 'faultAlerts');
    }
  );
}

export function subscribeThresholdConfigs(
  onData: (configs: Record<string, ThresholdConfigRecord>) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(collection(db, 'thresholdConfigs'), limit(25));
  return onSnapshot(
    q,
    (snapshot) => {
      const map: Record<string, ThresholdConfigRecord> = {};
      for (const d of snapshot.docs) {
        const data = d.data();
        map[String(data.coilId)] = {
          coilId: String(data.coilId),
          earlyDegradation: Number(data.earlyDegradation),
          moderate: Number(data.moderate),
          critical: Number(data.critical),
          ewmaLambda: Number(data.ewmaLambda),
          windowSamples: Number(data.windowSamples) as 512 | 1024 | 2048,
          updatedByUid: String(data.updatedByUid),
        };
      }
      onData(map);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, 'thresholdConfigs');
    }
  );
}

export function subscribeAuditLogs(
  onData: (logs: AuditLogRecord[]) => void,
  onError?: (err: Error) => void,
  maxItems = 25
): () => void {
  const safeLimit = Math.min(Math.max(1, maxItems), 100);
  const q = query(
    collection(db, 'auditLogs'),
    orderBy('createdAt', 'desc'),
    orderBy(documentId(), 'desc'),
    limit(safeLimit)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const logs: AuditLogRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          logId: String(data.logId),
          coilId: String(data.coilId),
          actorUid: String(data.actorUid),
          actorEmail: String(data.actorEmail),
          action: data.action,
          targetId: String(data.targetId),
          summary: String(data.summary),
          createdAtIso: toIsoString(data.createdAt),
        };
      });
      onData(logs);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, 'auditLogs');
    }
  );
}

export async function fetchUsersPage(
  pageSize = 25,
  cursor?: QueryDocumentSnapshot | null
): Promise<PaginatedResult<AppUserProfile>> {
  const safeSize = Math.min(Math.max(1, pageSize), 100);
  try {
    const constraints = cursor
      ? [orderBy(documentId(), 'asc'), startAfter(cursor), limit(safeSize + 1)]
      : [orderBy(documentId(), 'asc'), limit(safeSize + 1)];
    const snap = await getDocs(query(collection(db, 'users'), ...constraints));
    const hasMore = snap.docs.length > safeSize;
    const docs = hasMore ? snap.docs.slice(0, safeSize) : snap.docs;
    return {
      items: docs.map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid),
          displayName: String(data.displayName),
          email: String(data.email),
          role: data.role as UserRole,
        };
      }),
      nextCursor: hasMore ? docs[docs.length - 1] ?? null : null,
      hasMore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function fetchAllUsersForAdmin(): Promise<AppUserProfile[]> {
  const page = await fetchUsersPage(50);
  return page.items;
}

export async function fetchFaultAlertsPage(
  pageSize = 25,
  cursor?: QueryDocumentSnapshot | null,
  coilId?: string
): Promise<PaginatedResult<FaultAlertRecord>> {
  const safeSize = Math.min(Math.max(1, pageSize), 100);
  try {
    const base = coilId
      ? [where('coilId', '==', coilId), orderBy('createdAt', 'desc'), orderBy(documentId(), 'desc')]
      : [orderBy('createdAt', 'desc'), orderBy(documentId(), 'desc')];
    const q = cursor
      ? query(collection(db, 'faultAlerts'), ...base, startAfter(cursor), limit(safeSize + 1))
      : query(collection(db, 'faultAlerts'), ...base, limit(safeSize + 1));
    const snap = await getDocs(q);
    const hasMore = snap.docs.length > safeSize;
    const docs = hasMore ? snap.docs.slice(0, safeSize) : snap.docs;
    return {
      items: docs.map((d) => {
        const data = d.data();
        return {
          alertId: String(data.alertId),
          coilId: String(data.coilId),
          axis: data.axis,
          severity: data.severity,
          faultMode: data.faultMode,
          residualScore: Number(data.residualScore),
          healthIndex: Number(data.healthIndex),
          message: String(data.message),
          acknowledged: Boolean(data.acknowledged),
          acknowledgedByUid: data.acknowledgedByUid ? String(data.acknowledgedByUid) : null,
          acknowledgedNote: data.acknowledgedNote ? String(data.acknowledgedNote) : null,
          createdByUid: String(data.createdByUid),
          createdAtIso: toIsoString(data.createdAt),
        };
      }),
      nextCursor: hasMore ? docs[docs.length - 1] ?? null : null,
      hasMore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'faultAlerts');
  }
}

export async function fetchAuditLogsPage(
  pageSize = 25,
  cursor?: QueryDocumentSnapshot | null
): Promise<PaginatedResult<AuditLogRecord>> {
  const safeSize = Math.min(Math.max(1, pageSize), 100);
  try {
    const base = [orderBy('createdAt', 'desc'), orderBy(documentId(), 'desc')];
    const q = cursor
      ? query(collection(db, 'auditLogs'), ...base, startAfter(cursor), limit(safeSize + 1))
      : query(collection(db, 'auditLogs'), ...base, limit(safeSize + 1));
    const snap = await getDocs(q);
    const hasMore = snap.docs.length > safeSize;
    const docs = hasMore ? snap.docs.slice(0, safeSize) : snap.docs;
    return {
      items: docs.map((d) => {
        const data = d.data();
        return {
          logId: String(data.logId),
          coilId: String(data.coilId),
          actorUid: String(data.actorUid),
          actorEmail: String(data.actorEmail),
          action: data.action,
          targetId: String(data.targetId),
          summary: String(data.summary),
          createdAtIso: toIsoString(data.createdAt),
        };
      }),
      nextCursor: hasMore ? docs[docs.length - 1] ?? null : null,
      hasMore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLogs');
  }
}

export async function fetchCoilSnapshotsPage(
  coilId: string,
  pageSize = 20,
  cursor?: QueryDocumentSnapshot | null
): Promise<PaginatedResult<LongitudinalSnapshotRecord>> {
  const safeSize = Math.min(Math.max(1, pageSize), 100);
  try {
    const base = [
      where('coilId', '==', coilId),
      orderBy('createdAt', 'desc'),
      orderBy(documentId(), 'desc'),
    ];
    const q = cursor
      ? query(collection(db, 'longitudinalSnapshots'), ...base, startAfter(cursor), limit(safeSize + 1))
      : query(collection(db, 'longitudinalSnapshots'), ...base, limit(safeSize + 1));
    const snap = await getDocs(q);
    const hasMore = snap.docs.length > safeSize;
    const docs = hasMore ? snap.docs.slice(0, safeSize) : snap.docs;
    return {
      items: docs.map((d) => {
        const data = d.data();
        return {
          snapshotId: String(data.snapshotId),
          coilId: String(data.coilId),
          healthIndex: Number(data.healthIndex),
          reconstructionError: Number(data.reconstructionError),
          rmsAccelX: Number(data.rmsAccelX),
          rmsAccelY: Number(data.rmsAccelY),
          rmsAccelZ: Number(data.rmsAccelZ),
          coolantDeltaC: Number(data.coolantDeltaC),
          fbgStrainMicro: Number(data.fbgStrainMicro),
          recordedByUid: String(data.recordedByUid),
          createdAtIso: toIsoString(data.createdAt),
        };
      }),
      nextCursor: hasMore ? docs[docs.length - 1] ?? null : null,
      hasMore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'longitudinalSnapshots');
  }
}

export async function fetchCoilSnapshots(
  coilId: string,
  pageSize = 20
): Promise<LongitudinalSnapshotRecord[]> {
  const page = await fetchCoilSnapshotsPage(coilId, pageSize);
  return page.items;
}

export { SEED_AUDIT_LOGS };
