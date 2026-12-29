// ─── CLIENT AD MEDIA STORE (IndexedDB for uploaded videos / large images) ───
// Shared across /founder and /dashboard on the same origin so uploaded
// .mp4/.webm videos and 1600x600 images play cleanly without hitting 5MB localStorage limits.

const DB_NAME = 'chraka_ad_media_db'
const STORE_NAME = 'media_blobs'
const IDB_PREFIX = 'idb:'

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'))
  })
}

export function isIndexedDbMediaRef(url?: string): boolean {
  return typeof url === 'string' && url.startsWith(IDB_PREFIX)
}

/**
 * Store an uploaded video/image File in IndexedDB and return an `idb:<id>` reference.
 * Falls back to a temporary Blob URL if IndexedDB is blocked.
 */
export async function storeAdMediaFile(file: File): Promise<string> {
  const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  try {
    const db = await openMediaDb()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).put(file, id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('Failed to save media blob'))
    })
    db.close()
    return `${IDB_PREFIX}${id}`
  } catch {
    return URL.createObjectURL(file)
  }
}

/**
 * Resolve `idb:<id>` to a live `blob:` URL, or pass regular URLs/DataURLs straight through.
 */
export async function resolveAdMediaUrl(url?: string): Promise<string | undefined> {
  if (!url) return undefined
  if (!isIndexedDbMediaRef(url)) return url
  const key = url.slice(IDB_PREFIX.length)
  try {
    const db = await openMediaDb()
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const req = tx.objectStore(STORE_NAME).get(key)
      req.onsuccess = () => resolve(req.result as Blob | undefined)
      req.onerror = () => reject(req.error)
    })
    db.close()
    return blob ? URL.createObjectURL(blob) : undefined
  } catch {
    return undefined
  }
}
