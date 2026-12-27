const STORAGE_KEYS = {
  THEME: 'devcodex_theme',
  BOOKMARKS: 'devcodex_bookmarks',
  PROGRESS: 'devcodex_progress',
  ADMIN_TOKEN: 'devcodex_admin_token',
};

export function getStorageItem(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function setStorageItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or private mode errors gracefully
  }
}

export function removeStorageItem(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export { STORAGE_KEYS };
