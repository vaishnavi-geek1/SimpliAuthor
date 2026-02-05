"use client";

import { useState, useEffect, useCallback } from "react";

function getCookieValue<T>(key: string, defaultValue: T): T {
  if (typeof document !== "undefined") {
    const cookieMatch = document.cookie.match(new RegExp(`(?:^|; )${key}=([^;]*)`));
    if (cookieMatch) {
      try {
        const decoded = decodeURIComponent(cookieMatch[1]);
        // Try to parse as JSON first, fallback to string
        try {
          return JSON.parse(decoded);
        } catch {
          return decoded as T;
        }
      } catch (e) {
        console.error(`Failed to parse cookie value for ${key}`, e);
        return defaultValue;
      }
    }
  }
  return defaultValue;
}

function setCookieValue<T>(key: string, value: T, days: number = 7): void {
  if (typeof document === "undefined") return;

  try {
    const maxAge = days * 24 * 60 * 60;
    const isSecure = window.location.protocol === 'https:';

    let cookieValue: string;
    if (typeof value === 'string') {
      cookieValue = encodeURIComponent(value);
    } else {
      cookieValue = encodeURIComponent(JSON.stringify(value));
    }

    document.cookie = `${key}=${cookieValue}; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`;
  } catch (e) {
    console.error(`Failed to set cookie value for ${key}`, e);
  }
}

function removeCookieValue(key: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${key}=; path=/; Max-Age=0; SameSite=Lax`;
}

export function useCookie<T>(key: string, defaultValue: T, days: number = 7): [T, (value: T | ((val: T) => T)) => void] {
  const [value, setValue] = useState<T>(defaultValue);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const cookieValue = getCookieValue(key, defaultValue);
    setValue(cookieValue);
    setIsInitialized(true);
  }, [key, defaultValue]);

  useEffect(() => {
    if (!isInitialized) return;

    try {
      if (value === null || value === undefined) {
        removeCookieValue(key);
      } else {
        setCookieValue(key, value, days);
      }
    } catch (e) {
      console.error(`Failed to update cookie for ${key}`, e);
    }
  }, [key, value, days, isInitialized]);

  const setValueCallback = useCallback((newValue: T | ((val: T) => T)) => {
    setValue(newValue);
  }, []);

  return [value, setValueCallback];
}

// Specialized hooks for common auth data
export function useUserRole(): [string | null, (role: string | null) => void] {
  return useCookie<string | null>("role", null);
}

export function useUser(): [any | null, (user: any | null) => void] {
  return useCookie<any | null>("userData", null);
}

export function useAuthToken(): [string | null, (token: string | null) => void] {
  return useCookie<string | null>("authToken", null);
}
