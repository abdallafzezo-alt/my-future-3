import { SentenceEntry, VolumeMeta } from '../types';

const DB_NAME = 'mostaqbalak_local_db';
const DB_VERSION = 3;
const STORE_NAME = 'curriculum';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      } else {
        // Clear older cache so v3 with German & English populates cleanly
        req.transaction?.objectStore(STORE_NAME).clear();
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveOfflineCurriculum(
  volumes: VolumeMeta[],
  sentences: SentenceEntry[]
): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(volumes, 'volumes_v3');
      store.put(sentences, 'sentences_v3');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Graceful skip if browser blocks IndexedDB (private mode)
  }
}

export async function loadOfflineCurriculum(): Promise<{
  volumes: VolumeMeta[];
  sentences: SentenceEntry[];
} | null> {
  try {
    const db = await openDb();
    const result = await new Promise<{
      volumes?: VolumeMeta[];
      sentences?: SentenceEntry[];
    }>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const vReq = store.get('volumes_v3');
      const sReq = store.get('sentences_v3');
      let volumes: VolumeMeta[] | undefined;
      let sentences: SentenceEntry[] | undefined;
      vReq.onsuccess = () => {
        volumes = vReq.result as VolumeMeta[] | undefined;
      };
      sReq.onsuccess = () => {
        sentences = sReq.result as SentenceEntry[] | undefined;
      };
      tx.oncomplete = () => resolve({ volumes, sentences });
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    if (
      result.volumes?.length === 10 &&
      result.sentences?.length === 5000 &&
      Boolean(result.sentences[0]?.translations?.de)
    ) {
      return { volumes: result.volumes, sentences: result.sentences };
    }
    return null;
  } catch {
    return null;
  }
}
