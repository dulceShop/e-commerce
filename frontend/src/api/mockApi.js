export const API_DELAY = 350;

export function delay(value, duration = API_DELAY) {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(structuredClone(value)), duration);
  });
}

export function readStorage(key, fallback) {
  try {
    const rawValue = window.localStorage.getItem(key);
    return rawValue ? JSON.parse(rawValue) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}