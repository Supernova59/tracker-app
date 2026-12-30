// Petit stockage clé/valeur dans IndexedDB. Les données restent sur l'appareil.
const DB_NAME = 'tracker'
const STORE = 'kv'

let dbPromise = null

const openDB = () => {
  dbPromise ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => {
      dbPromise = null
      reject(request.error)
    }
  })
  return dbPromise
}

export const readAll = async () => {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const store = db.transaction(STORE, 'readonly').objectStore(STORE)
    const keys = store.getAllKeys()
    const values = store.getAll()
    values.onsuccess = () =>
      resolve(Object.fromEntries(keys.result.map((key, i) => [key, values.result[i]])))
    values.onerror = () => reject(values.error)
  })
}

// Écrit toutes les entrées dans une seule transaction : tout passe, ou rien.
export const writeMany = async (entries) => {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    for (const [key, value] of Object.entries(entries)) tx.objectStore(STORE).put(value, key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}
