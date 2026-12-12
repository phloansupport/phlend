let deferred = null;
let initialized = false;
const listeners = new Set();

const notify = () => {
  listeners.forEach((listener) => listener());
};

/** A service worker is what lets the browser offer a real install prompt. */
async function registerWorker() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    await navigator.serviceWorker.register("/sw.js");
  } catch {
    // The install prompt simply stays unavailable.
  }
}

/** Captures the browser's install event once, so any page can trigger it later. */
export function initInstallPrompt() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  registerWorker();

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event;
    notify();
  });

  window.addEventListener("appinstalled", () => {
    deferred = null;
    notify();
  });
}

export function subscribeInstall(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function installAvailable() {
  return Boolean(deferred);
}

export function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    window.navigator.standalone === true
  );
}

/** Gives the browser a moment to offer the install event before we give up. */
export function waitForInstallEvent(timeout = 2000) {
  if (deferred) return Promise.resolve(true);
  return new Promise((resolve) => {
    const stop = () => {
      clearTimeout(timer);
      unsubscribe();
    };
    const timer = setTimeout(() => {
      stop();
      resolve(false);
    }, timeout);
    const unsubscribe = subscribeInstall(() => {
      if (!deferred) return;
      stop();
      resolve(true);
    });
  });
}

/** Opens the browser's install sheet. Returns "accepted" | "dismissed" | "unavailable". */
export async function promptInstall() {
  if (!deferred) return "unavailable";
  const event = deferred;
  deferred = null;
  notify();
  event.prompt();
  const choice = await event.userChoice;
  return choice?.outcome ?? "dismissed";
}