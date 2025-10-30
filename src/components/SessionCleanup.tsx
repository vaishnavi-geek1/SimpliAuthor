"use client";

import { useEffect, useRef } from "react";
import { clearAllAuthCookies } from "@/lib/auth"; // ✅ Your custom cookie cleanup

function doLogoutCleanup() {
  try {
    // Clear auth cookies
    clearAllAuthCookies();
  } catch {}

  try {
    // Clear all relevant localStorage/sessionStorage
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    localStorage.removeItem("userRole");
    sessionStorage.clear();
  } catch {}

  try {
    // Notify other tabs to logout
    const bc = new BroadcastChannel("sa-auth");
    bc.postMessage({ type: "force-logout" });
    bc.close();
  } catch {}

  // Redirect to login
  window.location.href = "/login";
}

export default function SessionCleanup() {
  const reloadingRef = useRef(false);

  useEffect(() => {
    // Mark as reloading before page unload
    const markAsReloading = () => {
      reloadingRef.current = true;
      sessionStorage.setItem("sa-reload-flag", "true");
    };

    const handlePageHide = () => {
      const isReload = sessionStorage.getItem("sa-reload-flag") === "true";

      if (!isReload && !reloadingRef.current) {
        // This tab is being closed → broadcast logout
        const bc = new BroadcastChannel("sa-auth");
        bc.postMessage({ type: "force-logout" });
        bc.close();
      }
    };

    // Listen to cross-tab logout
    const bc = new BroadcastChannel("sa-auth");
    bc.onmessage = (e: MessageEvent) => {
      if (e?.data?.type === "force-logout") {
        doLogoutCleanup();
      }
    };

    // Register all necessary events
    window.addEventListener("beforeunload", markAsReloading);
    window.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        markAsReloading();
      }
    });
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.removeEventListener("beforeunload", markAsReloading);
      window.removeEventListener("visibilitychange", markAsReloading);
      window.removeEventListener("pagehide", handlePageHide);
      bc.close();
    };
  }, []);

  return null;
}
