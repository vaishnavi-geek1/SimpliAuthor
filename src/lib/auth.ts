export function setAuthTokenCookie(token: string, days: number = 7) {
  const maxAge = days * 24 * 60 * 60;
  const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
  document.cookie = `authToken=${encodeURIComponent(token)}; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`;
}

export function clearAuthTokenCookie() {
  document.cookie = `authToken=; path=/; Max-Age=0; SameSite=Lax`;
}


