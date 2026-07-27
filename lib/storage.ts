import type { StateStorage } from "zustand/middleware";

/**
 * SSR-safe storage adapter for zustand's persist middleware.
 * Next.js renders client components on the server too, where
 * `localStorage` does not exist, so we no-op there and only
 * touch the real localStorage in the browser.
 */
export const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(name);
  },
  setItem: (name, value) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(name, value);
  },
  removeItem: (name) => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(name);
  },
};
