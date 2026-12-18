import type { CardState, Claim } from '../shared/types';

const DB_NAME = 'leia-birthday-bingo-card';
const DB_VERSION = 1;
const OBJECT_STORE = 'kv';
const STORE_KEY = 'card-v1';
const FALLBACK_KEY = 'leia-birthday-bingo:card-v1';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(OBJECT_STORE)) {
          db.createObjectStore(OBJECT_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

function normalizeClaim(raw: unknown): Claim | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Partial<Claim>;
  if (
    typeof value.tileId !== 'string' ||
    typeof value.personName !== 'string' ||
    typeof value.photo !== 'string' ||
    !value.photo
  ) {
    return null;
  }
  return {
    tileId: value.tileId,
    personName: value.personName,
    photo: value.photo,
    claimedAt: typeof value.claimedAt === 'number' ? value.claimedAt : Date.now(),
  };
}

function normalizeCard(raw: unknown): CardState | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Partial<CardState>;
  if (!Array.isArray(value.board) || value.board.some((tileId) => typeof tileId !== 'string')) {
    return null;
  }

  const board = [...value.board];
  const claims: Record<string, Claim> = {};
  if (value.claims && typeof value.claims === 'object') {
    for (const [tileId, rawClaim] of Object.entries(value.claims)) {
      if (!board.includes(tileId)) continue;
      const claim = normalizeClaim(rawClaim);
      if (claim && claim.tileId === tileId) claims[tileId] = claim;
    }
  }

  return {
    board,
    claims,
    createdAt: typeof value.createdAt === 'number' ? value.createdAt : Date.now(),
    updatedAt: typeof value.updatedAt === 'number' ? value.updatedAt : Date.now(),
  };
}

async function readIdb(): Promise<unknown | undefined> {
  const db = await openDb();
  if (!db) return undefined;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(OBJECT_STORE, 'readonly');
      const request = tx.objectStore(OBJECT_STORE).get(STORE_KEY);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

async function writeIdb(value: CardState): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(OBJECT_STORE, 'readwrite');
      tx.objectStore(OBJECT_STORE).put(value, STORE_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

/** Returns the saved card for this device, or null if there isn't a usable one. */
export async function loadCard(): Promise<CardState | null> {
  const fromIdb = await readIdb();
  if (fromIdb !== undefined) return normalizeCard(fromIdb);

  try {
    const raw = window.localStorage.getItem(FALLBACK_KEY);
    if (raw) return normalizeCard(JSON.parse(raw));
  } catch {
    // Ignore unreadable storage.
  }
  return null;
}

/** Returns false when neither IndexedDB nor localStorage could persist the card. */
export async function saveCard(card: CardState): Promise<boolean> {
  const savedToIdb = await writeIdb(card);
  if (savedToIdb) return true;

  try {
    window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(card));
    return true;
  } catch {
    return false;
  }
}
