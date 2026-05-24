/**
 * storage.js
 * Centralized localStorage helpers with JSON serialization.
 */

const PREFIX = 'retell_ai_';

export const storage = {
  get: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(PREFIX + key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  set: (key, value) => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (err) {
      console.error('[Storage] Failed to set item:', err);
    }
  },

  remove: (key) => {
    localStorage.removeItem(PREFIX + key);
  },

  clear: () => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  },
};
