export function setAuthTokenCookie(token: string, days: number = 7) {
  const maxAge = days * 24 * 60 * 60;
  const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
  document.cookie = `authToken=${encodeURIComponent(token)}; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`;
}

export function clearAuthTokenCookie() {
  document.cookie = `authToken=; path=/; Max-Age=0; SameSite=Lax`;
}


export function getAuthTokenCookie() {
  const cookieMatch = typeof document !== 'undefined' ? document.cookie.match(/(?:^|; )authToken=([^;]*)/) : null;
  return cookieMatch ? decodeURIComponent(cookieMatch[1]) : null;
}

export function setWorkspaceDataCookie(workspaceData: any, days: number = 7) {
  const maxAge = days * 24 * 60 * 60;
  const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
  document.cookie = `role=${encodeURIComponent(workspaceData?.workspaces[0]?.role)}; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`
  document.cookie = `userId=${encodeURIComponent(workspaceData?.workspaces[0]?.userId)}; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`
  document.cookie = `workspaceId=${encodeURIComponent(workspaceData?.workspaces[0]?.workspaceId)}; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`
  document.cookie = `workspaceType=${encodeURIComponent(workspaceData?.workspaces[0]?.workspaceType)}; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`
}

export function clearWorkspaceCookies() {
  const names = ['role', 'userId', 'workspaceId', 'workspaceType'];
  for (const name of names) {
    document.cookie = `${name}=; path=/; Max-Age=0; SameSite=Lax`;
  }
}

export function clearAllAuthCookies() {
  clearAuthTokenCookie();
  clearWorkspaceCookies();
}

export function setTokenValidatedCookie(minutes: number = 10) {
  const maxAge = minutes * 60;
  const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
  document.cookie = `tokenValidated=true; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`;
}