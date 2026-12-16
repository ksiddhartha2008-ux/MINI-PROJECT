import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore, Timestamp } from 'firebase-admin/firestore';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };
import {
  BOOTSTRAP_ADMIN_EMAIL,
  FIELD_LIMITS,
  type AuditAction,
  type CoilAssetRecord,
  type CoilAxis,
  type FaultAlertRecord,
  type LongitudinalSnapshotRecord,
  type SeverityStage,
  type ThresholdConfigRecord,
  type ThresholdInput,
  type UserRole,
} from '../shared/schemas';
import { SEED_ALERTS, SEED_COILS, SEED_THRESHOLDS } from '../data/seedFleet';
import { logger } from './logger';

const adminApp = getApps().length
  ? getApp()
  : initializeApp({
      projectId: firebaseConfig.projectId,
    });

export const adminAuth = getAuth(adminApp);
export const adminDb =
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? getFirestore(adminApp, firebaseConfig.firestoreDatabaseId)
    : getFirestore(adminApp);

export interface VerifiedTokenIdentity {
  uid: string;
  email: string;
  role: UserRole;
  isBootstrapAdmin: boolean;
}

export type TokenVerifierFn = (token: string) => Promise<VerifiedTokenIdentity>;

function isValidRole(value: unknown): value is UserRole {
  return value === 'viewer' || value === 'engineer' || value === 'admin';
}

export function isPermissionDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { code?: unknown; message?: unknown };
  const code = record.code;
  const msg = typeof record.message === 'string' ? record.message : '';
  return (
    code === 7 ||
    code === 'permission-denied' ||
    code === 'auth/insufficient-permission' ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('insufficient permission')
  );
}

export async function verifyFirebaseIdToken(token: string): Promise<VerifiedTokenIdentity> {
  const decoded = await adminAuth.verifyIdToken(token);
  if (!decoded.email || decoded.email_verified !== true) {
    throw new Error('Verified email required');
  }
  const isBootstrapAdmin =
    decoded.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
  const claimRole = (decoded as Record<string, unknown>).role;
  const role: UserRole = isBootstrapAdmin
    ? 'admin'
    : isValidRole(claimRole)
    ? claimRole
    : 'viewer';

  return {
    uid: decoded.uid,
    email: decoded.email,
    role,
    isBootstrapAdmin,
  };
}

function makeServerId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

export async function stampUserRoleAndAuditAdmin(params: {
  targetUid: string;
  newRole: UserRole;
  coilId: string;
  actorUid: string;
  actorEmail: string;
}): Promise<{ customClaimsStamped: boolean; firestoreUpdated: boolean }> {
  const targetRecord = await adminAuth.getUser(params.targetUid);
  const existingClaims = targetRecord.customClaims ?? {};
  await adminAuth.setCustomUserClaims(params.targetUid, {
    ...existingClaims,
    role: params.newRole,
  });

  const batch = adminDb.batch();
  const userRef = adminDb.collection('users').doc(params.targetUid);
  batch.set(
    userRef,
    {
      role: params.newRole,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  if (params.newRole === 'admin') {
    batch.set(adminDb.collection('admins').doc(params.targetUid), {
      uid: params.targetUid,
      email: (targetRecord.email || '').slice(0, FIELD_LIMITS.EMAIL_MAX),
      grantedBy: params.actorUid,
      createdAt: FieldValue.serverTimestamp(),
    });
  }

  const logId = makeServerId('log');
  batch.set(adminDb.collection('auditLogs').doc(logId), {
    logId,
    coilId: params.coilId,
    actorUid: params.actorUid,
    actorEmail: params.actorEmail.slice(0, FIELD_LIMITS.EMAIL_MAX),
    action: 'ROLE_UPDATE' as AuditAction,
    targetId: params.targetUid,
    summary: `Stamped custom claim and updated user ${params.targetUid} role to ${params.newRole}.`.slice(
      0,
      FIELD_LIMITS.AUDIT_SUMMARY_MAX
    ),
    createdAt: FieldValue.serverTimestamp(),
  });

  await batch.commit();
  return { customClaimsStamped: true, firestoreUpdated: true };
}

export async function loadHydrationStateFromFirestore(): Promise<{
  coils: CoilAssetRecord[];
  thresholds: Record<string, ThresholdConfigRecord>;
  hydratedFromFirestore: boolean;
}> {
  try {
    const [coilSnap, threshSnap] = await Promise.all([
      adminDb.collection('coilAssets').limit(25).get(),
      adminDb.collection('thresholdConfigs').limit(25).get(),
    ]);

    const coils: CoilAssetRecord[] = [];
    coilSnap.forEach((docSnap) => {
      const d = docSnap.data();
      coils.push({
        coilId: String(d.coilId ?? docSnap.id),
        name: String(d.name ?? docSnap.id),
        scannerModel: String(d.scannerModel ?? 'MRI Scanner'),
        coilAxisModel: String(d.coilAxisModel ?? 'Gradient Coil'),
        fieldStrengthTesla: Number(d.fieldStrengthTesla ?? 3.0),
        location: String(d.location ?? 'Clinical Suite'),
        activeModelVersion: String(d.activeModelVersion ?? 'tcn-ae-v2.4-20khz'),
        status: (d.status as SeverityStage) ?? 'healthy',
        latestHealthIndex: Number(d.latestHealthIndex ?? 0.9),
        latestResidual: Number(d.latestResidual ?? 0.1),
        ownerUid: String(d.ownerUid ?? 'system'),
      });
    });

    const thresholds: Record<string, ThresholdConfigRecord> = {};
    threshSnap.forEach((docSnap) => {
      const d = docSnap.data();
      const coilId = String(d.coilId ?? docSnap.id);
      thresholds[coilId] = {
        coilId,
        earlyDegradation: Number(d.earlyDegradation ?? 0.35),
        moderate: Number(d.moderate ?? 0.58),
        critical: Number(d.critical ?? 0.78),
        ewmaLambda: Number(d.ewmaLambda ?? 0.15),
        windowSamples: (Number(d.windowSamples ?? 2048) as 512 | 1024 | 2048),
        updatedByUid: String(d.updatedByUid ?? 'system'),
      };
    });

    return { coils, thresholds, hydratedFromFirestore: true };
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      logger.warn(
        'Firestore Admin hydration skipped (IAM permission not granted on project yet); using baseline seed configuration.'
      );
      return { coils: [], thresholds: {}, hydratedFromFirestore: false };
    }
    logger.warn(
      { err: err instanceof Error ? err.message : String(err) },
      'Firestore Admin hydration unavailable'
    );
    return { coils: [], thresholds: {}, hydratedFromFirestore: false };
  }
}

export async function refreshThresholdFromFirestore(
  coilId: string
): Promise<ThresholdConfigRecord | null> {
  try {
    const snap = await adminDb.collection('thresholdConfigs').doc(coilId).get();
    if (!snap.exists) return null;
    const d = snap.data();
    if (!d) return null;
    return {
      coilId: String(d.coilId ?? coilId),
      earlyDegradation: Number(d.earlyDegradation),
      moderate: Number(d.moderate),
      critical: Number(d.critical),
      ewmaLambda: Number(d.ewmaLambda),
      windowSamples: Number(d.windowSamples) as 512 | 1024 | 2048,
      updatedByUid: String(d.updatedByUid ?? 'system'),
    };
  } catch {
    return null;
  }
}

export async function writeAuditLogAdmin(params: {
  coilId: string;
  actorUid: string;
  actorEmail: string;
  action: AuditAction;
  targetId: string;
  summary: string;
}): Promise<boolean> {
  try {
    const logId = makeServerId('log');
    await adminDb.collection('auditLogs').doc(logId).set({
      logId,
      coilId: params.coilId,
      actorUid: params.actorUid,
      actorEmail: params.actorEmail.slice(0, FIELD_LIMITS.EMAIL_MAX),
      action: params.action,
      targetId: params.targetId.slice(0, FIELD_LIMITS.UID_MAX),
      summary: params.summary.slice(0, FIELD_LIMITS.AUDIT_SUMMARY_MAX),
      createdAt: FieldValue.serverTimestamp(),
    });
    return true;
  } catch (err) {
    if (!isPermissionDeniedError(err)) {
      logger.warn({ err: err instanceof Error ? err.message : String(err) }, 'Audit log write failed');
    }
    return false;
  }
}

export async function writeThresholdConfigAndAuditAdmin(params: {
  config: ThresholdInput;
  actorUid: string;
  actorEmail: string;
}): Promise<boolean> {
  try {
    const ref = adminDb.collection('thresholdConfigs').doc(params.config.coilId);
    const existing = await ref.get();
    const batch = adminDb.batch();

    if (existing.exists) {
      batch.update(ref, {
        earlyDegradation: params.config.earlyDegradation,
        moderate: params.config.moderate,
        critical: params.config.critical,
        ewmaLambda: params.config.ewmaLambda,
        windowSamples: params.config.windowSamples,
        updatedByUid: params.actorUid,
        updatedAt: FieldValue.serverTimestamp(),
      });
    } else {
      batch.set(ref, {
        ...params.config,
        updatedByUid: params.actorUid,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    const logId = makeServerId('log');
    batch.set(adminDb.collection('auditLogs').doc(logId), {
      logId,
      coilId: params.config.coilId,
      actorUid: params.actorUid,
      actorEmail: params.actorEmail.slice(0, FIELD_LIMITS.EMAIL_MAX),
      action: 'THRESHOLD_UPDATE' as AuditAction,
      targetId: params.config.coilId,
      summary: `Updated thresholds (${params.config.earlyDegradation}/${params.config.moderate}/${params.config.critical}, λ=${params.config.ewmaLambda}).`.slice(
        0,
        FIELD_LIMITS.AUDIT_SUMMARY_MAX
      ),
      createdAt: FieldValue.serverTimestamp(),
    });

    await batch.commit();
    return true;
  } catch (err) {
    if (!isPermissionDeniedError(err)) {
      logger.warn({ err: err instanceof Error ? err.message : String(err) }, 'Threshold write failed');
    }
    return false;
  }
}

export async function writeFaultAlertAndAuditAdmin(params: {
  coilId: string;
  axis: CoilAxis;
  severity: Exclude<SeverityStage, 'healthy'>;
  faultMode: FaultAlertRecord['faultMode'];
  residualScore: number;
  healthIndex: number;
  message: string;
  actorUid: string;
  actorEmail: string;
  auditAction?: AuditAction;
}): Promise<string | null> {
  try {
    const alertId = makeServerId('alt');
    const logId = makeServerId('log');
    const batch = adminDb.batch();

    batch.set(adminDb.collection('faultAlerts').doc(alertId), {
      alertId,
      coilId: params.coilId,
      axis: params.axis,
      severity: params.severity,
      faultMode: params.faultMode,
      residualScore: params.residualScore,
      healthIndex: params.healthIndex,
      message: params.message.slice(0, FIELD_LIMITS.MESSAGE_MAX),
      acknowledged: false,
      createdByUid: params.actorUid,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    batch.set(adminDb.collection('auditLogs').doc(logId), {
      logId,
      coilId: params.coilId,
      actorUid: params.actorUid,
      actorEmail: params.actorEmail.slice(0, FIELD_LIMITS.EMAIL_MAX),
      action: (params.auditAction ?? 'FAULT_INJECT') as AuditAction,
      targetId: alertId,
      summary: params.message.slice(0, FIELD_LIMITS.AUDIT_SUMMARY_MAX),
      createdAt: FieldValue.serverTimestamp(),
    });

    await batch.commit();
    return alertId;
  } catch (err) {
    if (!isPermissionDeniedError(err)) {
      logger.warn({ err: err instanceof Error ? err.message : String(err) }, 'Fault alert write failed');
    }
    return null;
  }
}

export async function acknowledgeAlertAndAuditAdmin(params: {
  alertId: string;
  note: string;
  actorUid: string;
  actorEmail: string;
}): Promise<boolean> {
  const alertRef = adminDb.collection('faultAlerts').doc(params.alertId);
  const snap = await alertRef.get();
  if (!snap.exists) {
    throw new Error('Alert not found');
  }
  const data = snap.data();
  const coilId = String(data?.coilId ?? 'bay-01-3t-neuro');
  const cleanNote = params.note.trim().slice(0, FIELD_LIMITS.NOTE_MAX);
  const logId = makeServerId('log');

  const batch = adminDb.batch();
  batch.update(alertRef, {
    acknowledged: true,
    acknowledgedByUid: params.actorUid,
    acknowledgedNote: cleanNote,
    acknowledgedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  batch.set(adminDb.collection('auditLogs').doc(logId), {
    logId,
    coilId,
    actorUid: params.actorUid,
    actorEmail: params.actorEmail.slice(0, FIELD_LIMITS.EMAIL_MAX),
    action: 'ALERT_ACKNOWLEDGE' as AuditAction,
    targetId: params.alertId,
    summary: `Acknowledged alert ${params.alertId}: ${cleanNote}`.slice(
      0,
      FIELD_LIMITS.AUDIT_SUMMARY_MAX
    ),
    createdAt: FieldValue.serverTimestamp(),
  });
  await batch.commit();
  return true;
}

export async function writeLongitudinalSnapshotAdmin(params: {
  coilId: string;
  healthIndex: number;
  reconstructionError: number;
  rmsAccelX: number;
  rmsAccelY: number;
  rmsAccelZ: number;
  coolantDeltaC: number;
  fbgStrainMicro: number;
  recordedByUid: string;
  actorEmail?: string;
  writeAudit?: boolean;
}): Promise<string | null> {
  try {
    const snapshotId = makeServerId('snp');
    const batch = adminDb.batch();

    batch.set(adminDb.collection('longitudinalSnapshots').doc(snapshotId), {
      snapshotId,
      coilId: params.coilId,
      healthIndex: params.healthIndex,
      reconstructionError: params.reconstructionError,
      rmsAccelX: params.rmsAccelX,
      rmsAccelY: params.rmsAccelY,
      rmsAccelZ: params.rmsAccelZ,
      coolantDeltaC: params.coolantDeltaC,
      fbgStrainMicro: params.fbgStrainMicro,
      recordedByUid: params.recordedByUid,
      createdAt: FieldValue.serverTimestamp(),
    });

    if (params.writeAudit && params.actorEmail) {
      const logId = makeServerId('log');
      batch.set(adminDb.collection('auditLogs').doc(logId), {
        logId,
        coilId: params.coilId,
        actorUid: params.recordedByUid,
        actorEmail: params.actorEmail.slice(0, FIELD_LIMITS.EMAIL_MAX),
        action: 'SNAPSHOT_SAVE' as AuditAction,
        targetId: snapshotId,
        summary: `Captured longitudinal snapshot (HI=${params.healthIndex.toFixed(3)}, residual=${params.reconstructionError.toFixed(3)}).`,
        createdAt: FieldValue.serverTimestamp(),
      });
    }

    await batch.commit();
    return snapshotId;
  } catch (err) {
    if (!isPermissionDeniedError(err)) {
      logger.warn(
        { err: err instanceof Error ? err.message : String(err) },
        'Longitudinal snapshot write failed'
      );
    }
    return null;
  }
}

export async function fetchRecentSnapshotsAdmin(
  coilId: string,
  maxPoints = 36
): Promise<LongitudinalSnapshotRecord[]> {
  try {
    const snap = await adminDb
      .collection('longitudinalSnapshots')
      .where('coilId', '==', coilId)
      .orderBy('createdAt', 'desc')
      .limit(maxPoints)
      .get();

    const rows: LongitudinalSnapshotRecord[] = [];
    snap.forEach((d) => {
      const data = d.data();
      const ts = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
      rows.push({
        snapshotId: String(data.snapshotId ?? d.id),
        coilId: String(data.coilId ?? coilId),
        healthIndex: Number(data.healthIndex),
        reconstructionError: Number(data.reconstructionError),
        rmsAccelX: Number(data.rmsAccelX),
        rmsAccelY: Number(data.rmsAccelY),
        rmsAccelZ: Number(data.rmsAccelZ),
        coolantDeltaC: Number(data.coolantDeltaC),
        fbgStrainMicro: Number(data.fbgStrainMicro),
        recordedByUid: String(data.recordedByUid ?? 'system'),
        createdAtIso: ts.toISOString(),
      });
    });
    return rows.reverse();
  } catch {
    return [];
  }
}

export async function seedFleetIfEmptyAdmin(actorUid: string, actorEmail: string): Promise<boolean> {
  try {
    const existing = await adminDb.collection('coilAssets').limit(1).get();
    if (!existing.empty) return false;

    const batch = adminDb.batch();
    for (const coil of SEED_COILS) {
      batch.set(adminDb.collection('coilAssets').doc(coil.coilId), {
        ...coil,
        ownerUid: actorUid,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      const thresh = SEED_THRESHOLDS[coil.coilId];
      if (thresh) {
        batch.set(adminDb.collection('thresholdConfigs').doc(coil.coilId), {
          ...thresh,
          updatedByUid: actorUid,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
    }

    for (const alert of SEED_ALERTS) {
      batch.set(adminDb.collection('faultAlerts').doc(alert.alertId), {
        alertId: alert.alertId,
        coilId: alert.coilId,
        axis: alert.axis,
        severity: alert.severity,
        faultMode: alert.faultMode,
        residualScore: alert.residualScore,
        healthIndex: alert.healthIndex,
        message: alert.message.slice(0, FIELD_LIMITS.MESSAGE_MAX),
        acknowledged: alert.acknowledged,
        ...(alert.acknowledged
          ? {
              acknowledgedByUid: alert.acknowledgedByUid ?? actorUid,
              acknowledgedNote: alert.acknowledgedNote ?? null,
              acknowledgedAt: FieldValue.serverTimestamp(),
            }
          : {}),
        createdByUid: actorUid,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    const logId = makeServerId('log');
    batch.set(adminDb.collection('auditLogs').doc(logId), {
      logId,
      coilId: SEED_COILS[0].coilId,
      actorUid,
      actorEmail: actorEmail.slice(0, FIELD_LIMITS.EMAIL_MAX),
      action: 'COIL_REGISTER' as AuditAction,
      targetId: 'fleet-initial-seed',
      summary:
        'Initialized default 3-scanner MRI gradient coil fleet and calibrated Stage 1/2/3 thresholds.',
      createdAt: FieldValue.serverTimestamp(),
    });

    await batch.commit();
    return true;
  } catch {
    return false;
  }
}

export async function fetchFaultAlertsAdmin(maxAlerts = 50): Promise<FaultAlertRecord[] | null> {
  try {
    const snap = await adminDb
      .collection('faultAlerts')
      .orderBy('createdAt', 'desc')
      .limit(maxAlerts)
      .get();

    const rows: FaultAlertRecord[] = [];
    snap.forEach((d) => {
      const data = d.data();
      const ts = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
      rows.push({
        alertId: String(data.alertId ?? d.id),
        coilId: String(data.coilId),
        axis: (data.axis as CoilAxis) ?? 'MULTI',
        severity: (data.severity as Exclude<SeverityStage, 'healthy'>) ?? 'early_degradation',
        faultMode: (data.faultMode as FaultAlertRecord['faultMode']) ?? 'residual_drift',
        residualScore: Number(data.residualScore ?? 0),
        healthIndex: Number(data.healthIndex ?? 1),
        message: String(data.message ?? ''),
        acknowledged: Boolean(data.acknowledged),
        acknowledgedByUid: data.acknowledgedByUid ? String(data.acknowledgedByUid) : null,
        acknowledgedNote: data.acknowledgedNote ? String(data.acknowledgedNote) : null,
        createdByUid: String(data.createdByUid ?? 'system'),
        createdAtIso: ts.toISOString(),
      });
    });
    return rows;
  } catch {
    return null;
  }
}
