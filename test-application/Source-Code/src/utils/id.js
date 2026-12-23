let fallbackCounter = 0;

/**
 * Generates a lightweight unique string ID suitable for offline-first records.
 * @param {string} prefix Optional prefix such as 'task', 'box', or 'item'.
 * @returns {string}
 */
export function createId(prefix = 'id') {
  fallbackCounter += 1;
  const time = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${time}_${fallbackCounter}_${rand}`;
}
