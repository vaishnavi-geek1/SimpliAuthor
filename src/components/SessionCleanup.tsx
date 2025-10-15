"use client";

import { useEffect, useRef } from "react";
import { clearAllAuthCookies } from "@/lib/auth";
function isReload(): boolean {
  try {
    const nav = performance.getEntriesByType("navigation")[0] as any;
    return !!nav && nav.type === "reload";
  } catch {
    return false;
  }
}

function doLogoutCleanup() {
  try {
    // Clear cookies used for auth
    clearAllAuthCookies();
  } catch {}

  try {
    // Clear relevant local/session storage
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    localStorage.removeItem("userRole");
    sessionStorage.clear();
  } catch {}

  try {
    // Broadcast to other tabs to clear as well
    const bc = new BroadcastChannel("sa-auth");
    bc.postMessage({ type: "force-logout" });
    bc.close();
  } catch {}
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}

export default function SessionCleanup() {
  const cleanedRef = useRef(false);
  useEffect(() => {
    const onPageHide = () => {
      if (cleanedRef.current) return;
      if (isReload()) return; // don't logout on reload
      cleanedRef.current = true;
      doLogoutCleanup();
    };

    const onUnload = () => {
      if (cleanedRef.current) return;
      if (isReload()) return;
      cleanedRef.current = true;
      doLogoutCleanup();
    };

    const onBC = (e: MessageEvent) => {
      if (e?.data?.type === "force-logout") {
        doLogoutCleanup();
      }
    };

    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("unload", onUnload);
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel("sa-auth");
      bc.onmessage = onBC;
    } catch {}

    return () => {
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("unload", onUnload);
      try { bc && bc.close(); } catch {}
    };
  }, []);

  return null;
}


