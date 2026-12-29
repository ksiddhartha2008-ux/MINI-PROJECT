import fs from 'fs';
import path from 'path';
import test from 'node:test';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };
import { BOOTSTRAP_ADMIN_EMAIL } from '../shared/schemas';

const EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST;

async function setupEnv(): Promise<RulesTestEnvironment> {
  const [host, portStr] = (EMULATOR_HOST || '127.0.0.1:8080').split(':');
  return initializeTestEnvironment({
    projectId: firebaseConfig.projectId,
    firestore: {
      host,
      port: Number(portStr || 8080),
      rules: fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8'),
    },
  });
}

test(
  'Firestore RBAC rules enforce viewer, engineer, admin matrix, self-demotion guard, and immutable auditLogs',
  { skip: !EMULATOR_HOST ? 'Requires FIRESTORE_EMULATOR_HOST (run via firebase emulators:exec)' : false },
  async () => {
    const testEnv = await setupEnv();
    try {
      await testEnv.withSecurityRulesDisabled(async (ctx) => {
        const db = ctx.firestore();
        await setDoc(doc(db, 'users', 'viewer-1'), {
          uid: 'viewer-1',
          displayName: 'Viewer One',
          email: 'viewer@hospital.org',
          role: 'viewer',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'users', 'engineer-1'), {
          uid: 'engineer-1',
          displayName: 'Engineer One',
          email: 'engineer@hospital.org',
          role: 'engineer',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'users', 'admin-1'), {
          uid: 'admin-1',
          displayName: 'Admin One',
          email: 'admin@hospital.org',
          role: 'admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'admins', 'admin-1'), {
          uid: 'admin-1',
          email: 'admin@hospital.org',
          grantedBy: 'admin-1',
          createdAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'coilAssets', 'bay-01-3t-neuro'), {
          coilId: 'bay-01-3t-neuro',
          name: 'Prisma 3T',
          scannerModel: 'Siemens Prisma',
          coilAxisModel: 'XR',
          fieldStrengthTesla: 3.0,
          location: 'Suite A',
          activeModelVersion: 'tcn-ae-v2.4',
          status: 'healthy',
          latestHealthIndex: 0.92,
          latestResidual: 0.12,
          ownerUid: 'admin-1',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'auditLogs', 'log-seed-1'), {
          logId: 'log-seed-1',
          coilId: 'bay-01-3t-neuro',
          actorUid: 'admin-1',
          actorEmail: 'admin@hospital.org',
          action: 'COIL_REGISTER',
          targetId: 'bay-01-3t-neuro',
          summary: 'Seed coil registered',
          createdAt: serverTimestamp(),
        });
      });

      const unauthDb = testEnv.unauthenticatedContext().firestore();
      const externalDb = testEnv
        .authenticatedContext('external-user', {
          email: 'stranger@example.com',
          email_verified: true,
        })
        .firestore();
      const viewerDb = testEnv
        .authenticatedContext('viewer-1', { email: 'viewer@hospital.org', email_verified: true })
        .firestore();
      const engineerDb = testEnv
        .authenticatedContext('engineer-1', { email: 'engineer@hospital.org', email_verified: true })
        .firestore();
      const adminDb = testEnv
        .authenticatedContext('admin-1', { email: 'admin@hospital.org', email_verified: true })
        .firestore();
      const bootstrapDb = testEnv
        .authenticatedContext('boot-admin', {
          email: BOOTSTRAP_ADMIN_EMAIL,
          email_verified: true,
        })
        .firestore();

      // 1. Unauthenticated and unregistered external users denied fleet reads
      await assertFails(getDoc(doc(unauthDb, 'coilAssets', 'bay-01-3t-neuro')));
      await assertFails(getDoc(doc(externalDb, 'coilAssets', 'bay-01-3t-neuro')));
      await assertFails(getDocs(query(collection(externalDb, 'faultAlerts'), limit(20))));

      // 2. Viewer can get & list fleet coilAssets/thresholdConfigs/faultAlerts, cannot write thresholdConfigs or read/list auditLogs
      await assertSucceeds(getDoc(doc(viewerDb, 'coilAssets', 'bay-01-3t-neuro')));
      await assertSucceeds(getDocs(query(collection(viewerDb, 'coilAssets'), limit(25))));
      await assertSucceeds(getDocs(query(collection(viewerDb, 'thresholdConfigs'), limit(25))));
      await assertSucceeds(getDocs(query(collection(viewerDb, 'faultAlerts'), limit(50))));
      await assertFails(
        setDoc(doc(viewerDb, 'thresholdConfigs', 'bay-01-3t-neuro'), {
          coilId: 'bay-01-3t-neuro',
          earlyDegradation: 0.35,
          moderate: 0.58,
          critical: 0.78,
          ewmaLambda: 0.15,
          windowSamples: 1024,
          updatedByUid: 'viewer-1',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
      await assertFails(getDoc(doc(viewerDb, 'auditLogs', 'log-seed-1')));
      await assertFails(getDocs(query(collection(viewerDb, 'auditLogs'), orderBy('createdAt', 'desc'), limit(40))));

      // 3. Viewer cannot self-escalate role
      await assertFails(
        updateDoc(doc(viewerDb, 'users', 'viewer-1'), {
          role: 'admin',
          updatedAt: serverTimestamp(),
        })
      );

      // 4. Engineer can write valid monotonic thresholds and read auditLogs, but cannot create auditLogs directly
      await assertSucceeds(
        setDoc(doc(engineerDb, 'thresholdConfigs', 'bay-01-3t-neuro'), {
          coilId: 'bay-01-3t-neuro',
          earlyDegradation: 0.35,
          moderate: 0.58,
          critical: 0.78,
          ewmaLambda: 0.15,
          windowSamples: 1024,
          updatedByUid: 'engineer-1',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
      await assertSucceeds(getDoc(doc(engineerDb, 'auditLogs', 'log-seed-1')));
      await assertSucceeds(getDocs(query(collection(engineerDb, 'auditLogs'), orderBy('createdAt', 'desc'), limit(40))));
      await assertSucceeds(getDocs(query(collection(bootstrapDb, 'auditLogs'), orderBy('createdAt', 'desc'), limit(40))));
      await assertFails(
        setDoc(doc(engineerDb, 'auditLogs', 'log-forged'), {
          logId: 'log-forged',
          coilId: 'bay-01-3t-neuro',
          actorUid: 'engineer-1',
          actorEmail: 'engineer@hospital.org',
          action: 'THRESHOLD_UPDATE',
          targetId: 'bay-01-3t-neuro',
          summary: 'Forged client log',
          createdAt: serverTimestamp(),
        })
      );

      // 5. Admin cannot create auditLogs, CAN promote another user, and CANNOT self-demote
      await assertFails(
        setDoc(doc(adminDb, 'auditLogs', 'log-admin-forged'), {
          logId: 'log-admin-forged',
          coilId: 'bay-01-3t-neuro',
          actorUid: 'admin-1',
          actorEmail: 'admin@hospital.org',
          action: 'ROLE_UPDATE',
          targetId: 'viewer-1',
          summary: 'Forged admin client log',
          createdAt: serverTimestamp(),
        })
      );
      await assertSucceeds(
        updateDoc(doc(adminDb, 'users', 'viewer-1'), {
          role: 'engineer',
          updatedAt: serverTimestamp(),
        })
      );
      await assertFails(
        updateDoc(doc(adminDb, 'users', 'admin-1'), {
          role: 'viewer',
          updatedAt: serverTimestamp(),
        })
      );

      // 6. Bootstrap admin can create own admin user profile
      await assertSucceeds(
        setDoc(doc(bootstrapDb, 'users', 'boot-admin'), {
          uid: 'boot-admin',
          displayName: 'Bootstrap Admin',
          email: BOOTSTRAP_ADMIN_EMAIL,
          role: 'admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } finally {
      await testEnv.cleanup();
    }
  }
);
