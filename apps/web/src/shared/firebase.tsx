import { demoDb } from './demo/store';

/**
 * Kept as the app's data entry point so pages do not need to know whether the
 * source is Firebase or the local demo store. The public demo runs fully local.
 */
export const db = demoDb;
export const storage = { __demoStorage: true } as const;
export const firebaseConfigured = true;
export const firebaseMissingKeys: string[] = [];
