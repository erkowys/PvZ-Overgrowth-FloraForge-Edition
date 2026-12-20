const DB_NAME = 'PvZOvergrowthDB';
const DB_VERSION = 1;
const STORE_NAME = 'kv';

export const DB = {
  _dbPromise: null,

  open() {
    if (this._dbPromise) return this._dbPromise;
    this._dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB non disponible sur ce navigateur.'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Impossible d\'ouvrir IndexedDB.'));
    });
    return this._dbPromise;
  },

  async get(key) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result !== undefined ? req.result : null);
      req.onerror = () => reject(req.error || new Error('Erreur de lecture IndexedDB.'));
    });
  },

  async set(key, value) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).put(value, key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error || new Error('Erreur d\'écriture IndexedDB.'));
    });
  },

  async remove(key) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).delete(key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error || new Error('Erreur de suppression IndexedDB.'));
    });
  },

  async migrateFromLocalStorage(legacyKey, targetKey) {
    try {
      const existing = await this.get(targetKey);
      if (existing !== null) return { migrated: false, data: existing };
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(legacyKey) : null;
      if (!raw) return { migrated: false, data: null };
      const parsed = JSON.parse(raw);
      await this.set(targetKey, parsed);
      try { localStorage.removeItem(legacyKey); } catch (e) {}
      console.info('[OG.DB] Migration localStorage -> IndexedDB réussie.');
      return { migrated: true, data: parsed };
    } catch (err) {
      console.error('[OG.DB] Erreur de migration localStorage -> IndexedDB :', err);
      throw err;
    }
  }
};
