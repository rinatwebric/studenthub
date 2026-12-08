import { Timestamp } from './timestamp';
import { createSeedDocs, DEMO_USER_ID, translateSeedKey, translateSeedValue } from './seed';
import { getInitialLocale, type Locale } from '../i18n/locale';

/**
 * A deliberately small Firestore-shaped store for the public demo.
 *
 * It implements only the operations StudentHub uses: collections and docs,
 * equality/array-contains filters, ordering, limits, cursors, live snapshots,
 * increments and array add/remove. Everything is persisted in localStorage so
 * the demo is interactive without a Firebase project or a server.
 */
type DocData = Record<string, unknown>;

export type DemoDb = { readonly __demoDb: true };
export const demoDb: DemoDb = { __demoDb: true };
export { DEMO_USER_ID };

export interface CollectionRef {
  readonly kind: 'collection';
  readonly path: string[];
}

export interface DocumentRef {
  readonly kind: 'doc';
  readonly path: string[];
  readonly id: string;
}

export interface QueryRef {
  readonly kind: 'query';
  readonly collection: CollectionRef;
  readonly constraints: QueryConstraint[];
}

type QueryOperator = '==' | 'array-contains';

interface WhereConstraint {
  type: 'where';
  field: string;
  operator: QueryOperator;
  value: unknown;
}

interface OrderConstraint {
  type: 'orderBy';
  field: string;
  direction: 'asc' | 'desc';
}

interface LimitConstraint {
  type: 'limit';
  value: number;
}

interface CursorConstraint {
  type: 'startAt' | 'startAfter' | 'endAt';
  value: unknown;
  doc?: DocumentRef;
}

type QueryConstraint = WhereConstraint | OrderConstraint | LimitConstraint | CursorConstraint;

interface Store {
  version: number;
  docs: Record<string, DocData>;
}

const STORAGE_KEY = 'studenthub-demo-v1';
const STORE_VERSION = 2;
const listeners = new Set<() => void>();
let revision = 0;

const isBrowser = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

const reviveDates = (_key: string, value: unknown): unknown => {
  if (value && typeof value === 'object' && '__demoTimestamp' in value) {
    return Timestamp.fromMillis(Number(value.__demoTimestamp));
  }
  return value;
};

const encodeStore = (store: Store): string =>
  JSON.stringify(store, (_key, value) => {
    if (value instanceof Timestamp) {
      return { __demoTimestamp: value.toMillis() };
    }
    return value;
  });

const CATEGORY_ALIASES: Record<string, string> = {
  'Все': 'all',
  'Объявления': 'announcements',
  'Мероприятия': 'events',
  'Учёба': 'study',
  'Подработка': 'jobs',
  'Announcements': 'announcements',
  'Events': 'events',
  'Study': 'study',
  'Jobs': 'jobs'
};

export const normalizeCategory = (value: unknown) => {
  const category = typeof value === 'string' ? value : 'announcements';
  return CATEGORY_ALIASES[category] ?? category;
};

const migrateV1Store = (parsed: Store): Store => {
  const locale = getInitialLocale();
  const seed = createSeedDocs(locale);
  const docs = { ...parsed.docs };

  Object.keys(docs).forEach((key) => {
    const isPost = key.startsWith('posts/') && !key.slice('posts/'.length).includes('/');
    if (isPost) {
      docs[key] = { ...docs[key], category: normalizeCategory(docs[key].category) };
    }
    if (key.startsWith('users/') && docs[key].online === undefined && seed[key]) {
      docs[key] = {
        ...docs[key],
        online: seed[key].online,
        lastSeen: seed[key].lastSeen
      };
    }
  });

  Object.keys(seed)
    .filter((key) => key.startsWith('notifications/'))
    .forEach((key) => {
      if (!docs[key]) docs[key] = seed[key];
    });

  return { version: STORE_VERSION, docs };
};

const localizeStoreDocs = (docs: Record<string, DocData>, locale: Locale): Record<string, DocData> => {
  const next: Record<string, DocData> = {};
  Object.entries(docs).forEach(([key, data]) => {
    next[translateSeedKey(key, locale)] = translateSeedValue(data, locale);
  });
  return next;
};

const loadStore = (): Store => {
  const locale = getInitialLocale();
  if (isBrowser) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw, reviveDates) as Store;
        if (parsed.docs && typeof parsed.docs === 'object') {
          if (parsed.version === STORE_VERSION) {
            return { ...parsed, docs: localizeStoreDocs(parsed.docs, locale) };
          }
          if (parsed.version === 1) {
            const migrated = migrateV1Store(parsed);
            return { ...migrated, docs: localizeStoreDocs(migrated.docs, locale) };
          }
        }
      }
    } catch {
      // A stale/corrupt demo cache should never stop the app from opening.
    }
  }
  return { version: STORE_VERSION, docs: createSeedDocs(locale) };
};

let store = loadStore();

const persist = () => {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, encodeStore(store));
  } catch {
    // Private browsing / storage quota: in-memory demo still works.
  }
};

const notify = () => {
  revision += 1;
  persist();
  listeners.forEach((listener) => listener());
};

export const resetDemoData = (locale: Locale = getInitialLocale()) => {
  store = { version: STORE_VERSION, docs: createSeedDocs(locale) };
  notify();
};

/**
 * Re-localize the seeded parts of the demo without touching user-created
 * content (a typed message, a new post, an edited profile field, etc.).
 */
export const relocalizeDemoData = (locale: Locale) => {
  store = { ...store, docs: localizeStoreDocs(store.docs, locale) };
  notify();
};

const pathKey = (path: string[]) => path.join('/');

const readDoc = (path: string[]): DocData | undefined => store.docs[pathKey(path)];

const readCollection = (path: string[]): Array<{ id: string; path: string[]; data: DocData }> => {
  const prefix = `${pathKey(path)}/`;
  return Object.keys(store.docs)
    .filter((key) => key.startsWith(prefix) && !key.slice(prefix.length).includes('/'))
    .map((key) => ({
      id: key.slice(prefix.length),
      path: [...path, key.slice(prefix.length)],
      data: store.docs[key]
    }));
};

const compareValues = (left: unknown, right: unknown): number => {
  const normalize = (value: unknown): number | string => {
    if (value instanceof Timestamp) return value.toMillis();
    if (value instanceof Date) return value.getTime();
    if (typeof value === 'string') return value.toLowerCase();
    return value as number;
  };
  const a = normalize(left);
  const b = normalize(right);
  if (a === b) return 0;
  return a < b ? -1 : 1;
};

const matchesConstraints = (data: DocData, constraints: QueryConstraint[]) =>
  constraints.every((constraint) => {
    if (constraint.type !== 'where') return true;
    const value = data[constraint.field];
    if (constraint.operator === 'array-contains') {
      return Array.isArray(value) && value.includes(constraint.value);
    }
    return value === constraint.value;
  });

const applyOrdering = (
  rows: Array<{ id: string; path: string[]; data: DocData }>,
  constraints: QueryConstraint[]
) => {
  const orders = constraints.filter((constraint): constraint is OrderConstraint => constraint.type === 'orderBy');
  if (orders.length === 0) return rows;
  return [...rows].sort((a, b) => {
    for (const order of orders) {
      const comparison = compareValues(a.data[order.field], b.data[order.field]);
      if (comparison !== 0) return order.direction === 'desc' ? -comparison : comparison;
    }
    return a.id.localeCompare(b.id);
  });
};

const applyCursor = (
  rows: Array<{ id: string; path: string[]; data: DocData }>,
  constraints: QueryConstraint[]
) => {
  const orders = constraints.filter((constraint): constraint is OrderConstraint => constraint.type === 'orderBy');
  const cursor = constraints.find(
    (constraint): constraint is CursorConstraint =>
      constraint.type === 'startAt' || constraint.type === 'startAfter' || constraint.type === 'endAt'
  );
  if (!cursor || orders.length === 0) return rows;
  const field = orders[0].field;
  const direction = orders[0].direction;
  const cursorValue = cursor.doc
    ? readDoc(cursor.doc.path)?.[field]
    : cursor.value;
  return rows.filter((row) => {
    const comparison = compareValues(row.data[field], cursorValue);
    if (cursor.type === 'startAt') return direction === 'desc' ? comparison <= 0 : comparison >= 0;
    if (cursor.type === 'startAfter') return direction === 'desc' ? comparison < 0 : comparison > 0;
    return direction === 'desc' ? comparison >= 0 : comparison <= 0;
  });
};

const resolveQuery = (ref: QueryRef) => {
  const rows = readCollection(ref.collection.path)
    .filter((row) => matchesConstraints(row.data, ref.constraints));
  const ordered = applyCursor(applyOrdering(rows, ref.constraints), ref.constraints);
  const limitConstraint = ref.constraints.find(
    (constraint): constraint is LimitConstraint => constraint.type === 'limit'
  );
  return limitConstraint ? ordered.slice(0, limitConstraint.value) : ordered;
};

class DocumentSnapshot {
  readonly id: string;
  readonly ref: DocumentRef;
  private readonly value: DocData | undefined;

  constructor(ref: DocumentRef, value: DocData | undefined) {
    this.id = ref.path[ref.path.length - 1];
    this.ref = ref;
    this.value = value;
  }

  exists(): boolean {
    return this.value !== undefined;
  }

  data(): any {
    return this.value;
  }
}

class QueryDocumentSnapshot extends DocumentSnapshot {}

class QuerySnapshot {
  readonly docs: QueryDocumentSnapshot[];
  readonly empty: boolean;
  readonly size: number;

  constructor(docs: QueryDocumentSnapshot[]) {
    this.docs = docs;
    this.empty = docs.length === 0;
    this.size = docs.length;
  }

  forEach(callback: (doc: QueryDocumentSnapshot) => void): void {
    this.docs.forEach(callback);
  }

  docChanges(): Array<{ type: 'added'; doc: QueryDocumentSnapshot }> {
    return this.docs.map((doc) => ({ type: 'added' as const, doc }));
  }
}

export type { QueryDocumentSnapshot };
export { Timestamp };

export const collection = (base: DemoDb | CollectionRef | DocumentRef, ...segments: string[]): CollectionRef => {
  const path = 'path' in base ? base.path : [];
  return { kind: 'collection', path: [...path, ...segments] };
};

export const doc = (base: DemoDb | CollectionRef | DocumentRef, ...segments: string[]): DocumentRef => {
  const path = 'path' in base ? base.path : [];
  const fullPath = [...path, ...segments];
  return { kind: 'doc', path: fullPath, id: fullPath[fullPath.length - 1] ?? '' };
};

export const query = (ref: CollectionRef, ...constraints: QueryConstraint[]): QueryRef => ({
  kind: 'query',
  collection: ref,
  constraints
});

export const where = (field: string, operator: QueryOperator, value: unknown): WhereConstraint => ({
  type: 'where',
  field,
  operator,
  value
});

export const orderBy = (field: string, direction: 'asc' | 'desc' = 'asc'): OrderConstraint => ({
  type: 'orderBy',
  field,
  direction
});

export const limit = (value: number): LimitConstraint => ({ type: 'limit', value });
export const startAt = (value: unknown): CursorConstraint => ({ type: 'startAt', value });
export const endAt = (value: unknown): CursorConstraint => ({ type: 'endAt', value });
export const startAfter = (snapshot: DocumentSnapshot): CursorConstraint => ({
  type: 'startAfter',
  value: undefined,
  doc: snapshot.ref
});

const operationMarker = (operation: string, payload: Record<string, unknown> = {}) => ({
  __demoOperation: operation,
  ...payload
});

export const serverTimestamp = () => operationMarker('timestamp');

export const increment = (amount: number) => operationMarker('increment', { amount });

export const arrayUnion = (...elements: unknown[]) => operationMarker('arrayUnion', { elements });
export const arrayRemove = (...elements: unknown[]) => operationMarker('arrayRemove', { elements });

const resolveValue = (current: unknown, next: unknown): unknown => {
  if (!next || typeof next !== 'object') return next;
  if (next instanceof Date || next instanceof Timestamp) return next;
  const marker = next as { __demoOperation?: string; amount?: number; elements?: unknown[] };
  if (marker.__demoOperation === 'timestamp') return Timestamp.now();
  if (marker.__demoOperation === 'increment') return Number(current ?? 0) + Number(marker.amount ?? 0);
  if (marker.__demoOperation === 'arrayUnion') {
    const values = Array.isArray(current) ? current : [];
    return [...values, ...(marker.elements ?? []).filter((item) => !values.includes(item))];
  }
  if (marker.__demoOperation === 'arrayRemove') {
    const values = Array.isArray(current) ? current : [];
    return values.filter((item) => !(marker.elements ?? []).includes(item));
  }
  if (Array.isArray(next)) return next;
  return Object.fromEntries(
    Object.entries(next).map(([key, value]) => [key, resolveValue(undefined, value)])
  );
};

const writeDoc = (ref: DocumentRef, data: object, merge: boolean) => {
  const key = pathKey(ref.path);
  const current = merge ? store.docs[key] ?? {} : {};
  const next: DocData = { ...current };
  Object.entries(data).forEach(([field, value]) => {
    next[field] = resolveValue(current[field], value);
  });
  store.docs[key] = next;
};

const createId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `demo-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const addDoc = async (ref: CollectionRef, data: object): Promise<DocumentRef> => {
  const refWithId = doc(ref, createId());
  writeDoc(refWithId, data as DocData, false);
  notify();
  return refWithId;
};

export const setDoc = async (
  ref: DocumentRef,
  data: object,
  options?: { merge?: boolean }
): Promise<void> => {
  writeDoc(ref, data as DocData, options?.merge ?? false);
  notify();
};

export const updateDoc = async (ref: DocumentRef, data: object): Promise<void> => {
  writeDoc(ref, data as DocData, true);
  notify();
};

export const deleteDoc = async (ref: DocumentRef): Promise<void> => {
  const key = pathKey(ref.path);
  Object.keys(store.docs).forEach((docKey) => {
    if (docKey === key || docKey.startsWith(`${key}/`)) {
      delete store.docs[docKey];
    }
  });
  notify();
};

export const getDoc = async (ref: DocumentRef): Promise<DocumentSnapshot> =>
  new DocumentSnapshot(ref, readDoc(ref.path));

export const getDocs = async (ref: CollectionRef | QueryRef): Promise<QuerySnapshot> => {
  const rows = ref.kind === 'query' ? resolveQuery(ref) : readCollection(ref.path);
  return new QuerySnapshot(
    rows.map((row) => {
      const ref: DocumentRef = { kind: 'doc', path: row.path, id: row.id };
      return new QueryDocumentSnapshot(ref, row.data);
    })
  );
};

const currentSnapshot = (ref: DocumentRef | QueryRef): DocumentSnapshot | QuerySnapshot => {
  if (ref.kind === 'doc') {
    return new DocumentSnapshot(ref, readDoc(ref.path));
  }
  return new QuerySnapshot(
    resolveQuery(ref).map((row) => {
      const docRef: DocumentRef = { kind: 'doc', path: row.path, id: row.id };
      return new QueryDocumentSnapshot(docRef, row.data);
    })
  );
};

export function onSnapshot(
  ref: DocumentRef,
  next: (snapshot: DocumentSnapshot) => void,
  error?: (error: Error) => void
): () => void;
export function onSnapshot(
  ref: QueryRef | CollectionRef,
  next: (snapshot: QuerySnapshot) => void,
  error?: (error: Error) => void
): () => void;
export function onSnapshot(
  ref: DocumentRef | QueryRef | CollectionRef,
  next: (snapshot: any) => void,
  error?: (error: Error) => void
): () => void {
  const target = ref.kind === 'collection' ? query(ref) : ref;
  let lastRevision = -1;
  const emit = () => {
    if (lastRevision === revision) return;
    lastRevision = revision;
    try {
      next(currentSnapshot(target));
    } catch (caught) {
      error?.(caught instanceof Error ? caught : new Error(String(caught)));
    }
  };
  listeners.add(emit);
  emit();
  return () => listeners.delete(emit);
}

export const queryPath = (ref: QueryRef) => pathKey(ref.collection.path);
export const docPath = (ref: DocumentRef) => pathKey(ref.path);
