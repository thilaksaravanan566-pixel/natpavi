import {
  App,
  applicationDefault,
  cert,
  getApp,
  getApps,
  initializeApp,
  ServiceAccount,
} from 'firebase-admin/app';
import { Firestore, getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import type { Bucket } from '@google-cloud/storage';

interface GlobalFirebaseState {
  __natpaviFirestoreConfigured?: boolean;
}

const globalState = globalThis as unknown as GlobalFirebaseState;

function parseJsonEnv(raw: string | undefined): Record<string, unknown> | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed) as Record<string, unknown>;
  } catch {
    try {
      const decoded = Buffer.from(trimmed, 'base64').toString('utf8');
      return JSON.parse(decoded) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}

function getFirebaseRuntimeConfig(): Record<string, unknown> | null {
  return (
    parseJsonEnv(process.env.FIREBASE_CONFIG) ??
    parseJsonEnv(process.env.FIREBASE_WEBAPP_CONFIG)
  );
}

function getServiceAccountFromEnv(): ServiceAccount | null {
  const parsed = parseJsonEnv(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
  if (parsed && typeof parsed.project_id === 'string') {
    return {
      projectId: parsed.project_id,
      clientEmail: String(parsed.client_email || ''),
      privateKey: String(parsed.private_key || '').replace(/\\n/g, '\n'),
    };
  }
  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    };
  }
  return null;
}

function normalizeBucketName(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  return raw.trim().replace(/^gs:\/\//, '').replace(/\/+$/, '') || undefined;
}

export function resolveFirebaseProjectId(): string | undefined {
  const sa = getServiceAccountFromEnv();
  if (sa?.projectId) return sa.projectId;
  const runtimeCfg = getFirebaseRuntimeConfig();
  if (typeof runtimeCfg?.projectId === 'string' && runtimeCfg.projectId) {
    return runtimeCfg.projectId;
  }
  return (
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    process.env.GOOGLE_CLOUD_PROJECT ||
    process.env.GCLOUD_PROJECT ||
    undefined
  );
}

export function resolveStorageBucketName(): string | undefined {
  const explicit = normalizeBucketName(
    process.env.FIREBASE_STORAGE_BUCKET ||
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
  );
  if (explicit) return explicit;

  const runtimeCfg = getFirebaseRuntimeConfig();
  if (typeof runtimeCfg?.storageBucket === 'string') {
    const fromRuntime = normalizeBucketName(runtimeCfg.storageBucket);
    if (fromRuntime) return fromRuntime;
  }

  const projectId = resolveFirebaseProjectId();
  return projectId ? `${projectId}.firebasestorage.app` : undefined;
}

export function isFirebaseConfigured(): boolean {
  if (getServiceAccountFromEnv()) return true;
  if (getFirebaseRuntimeConfig()) return true;
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) return true;
  // On Firebase App Hosting / Cloud Run, K_SERVICE is set and ADC is available automatically
  if (process.env.K_SERVICE && resolveFirebaseProjectId()) return true;
  return false;
}

export function getFirebaseAdminApp(): App {
  if (getApps().length > 0) {
    return getApp();
  }

  const storageBucket = resolveStorageBucketName();
  const projectId = resolveFirebaseProjectId();
  const serviceAccount = getServiceAccountFromEnv();

  if (serviceAccount) {
    return initializeApp({
      credential: cert(serviceAccount),
      ...(projectId ? { projectId } : {}),
      ...(storageBucket ? { storageBucket } : {}),
    });
  }

  return initializeApp({
    credential: applicationDefault(),
    ...(projectId ? { projectId } : {}),
    ...(storageBucket ? { storageBucket } : {}),
  });
}

export function getFirestoreDb(): Firestore {
  const app = getFirebaseAdminApp();
  const db = getFirestore(app);
  if (!globalState.__natpaviFirestoreConfigured) {
    db.settings({ ignoreUndefinedProperties: true });
    globalState.__natpaviFirestoreConfigured = true;
  }
  return db;
}

export function getFirebaseBucket(): Bucket | null {
  const bucketName = resolveStorageBucketName();
  if (!bucketName) return null;
  const app = getFirebaseAdminApp();
  return getStorage(app).bucket(bucketName);
}
