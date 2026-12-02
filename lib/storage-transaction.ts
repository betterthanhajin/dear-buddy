type StorageAccess = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Write related values together; restore earlier writes if a later write fails. */
export function writeStorageTransaction(storage: StorageAccess, entries: readonly (readonly [string, string])[]) {
  const previous = entries.map(([key]) => [key, storage.getItem(key)] as const);
  let written = 0;
  try {
    for (const [key, value] of entries) { storage.setItem(key, value); written++; }
  } catch (error) {
    for (let index = written - 1; index >= 0; index--) {
      const [key, value] = previous[index];
      if (value === null) storage.removeItem(key); else storage.setItem(key, value);
    }
    throw error;
  }
}
