"use client";

import { useEffect } from "react";

const DEV_WORKER_RELOAD_KEY = "nguyen-to-dev-worker-reloaded";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      void (async () => {
        const hadController = navigator.serviceWorker.controller !== null;
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(
          registrations.map((registration) => registration.unregister()),
        );

        if ("caches" in window) {
          const cacheNames = await window.caches.keys();
          await Promise.all(
            cacheNames
              .filter((name) => name.startsWith("nguyen-to-static-"))
              .map((name) => window.caches.delete(name)),
          );
        }

        if (hadController && !sessionStorage.getItem(DEV_WORKER_RELOAD_KEY)) {
          sessionStorage.setItem(DEV_WORKER_RELOAD_KEY, "true");
          window.location.reload();
        } else if (!hadController) {
          sessionStorage.removeItem(DEV_WORKER_RELOAD_KEY);
        }
      })().catch((error: unknown) => {
        console.error("Development service worker cleanup failed", error);
      });
      return;
    }

    void navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((registration) => registration.update())
      .catch((error: unknown) => {
        console.error("Service worker registration/update failed", error);
      });
  }, []);

  return null;
}
