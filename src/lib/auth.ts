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
  document.cookie = `role=${encodeURIComponent(workspaceData?.workspaces[0]?.role)}; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`;
  document.cookie = `userId=${encodeURIComponent(workspaceData?.workspaces[0]?.userId)}; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`;
  document.cookie = `workspaceId=${encodeURIComponent(workspaceData?.workspaces[0]?.workspaceId)}; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`;
  document.cookie = `workspaceType=${encodeURIComponent(workspaceData?.workspaces[0]?.workspaceType)}; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`;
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
  clearUserDataCookies();
}

// New functions for comprehensive user data storage in cookies
export function setUserDataCookie(userData: any, days: number = 7) {
  const maxAge = days * 24 * 60 * 60;
  const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
  
  // Store user data as JSON in cookie
  const userDataString = JSON.stringify(userData);
  document.cookie = `userData=${encodeURIComponent(userDataString)}; path=/; Max-Age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`;
}

export function getUserDataCookie() {
  const cookieMatch = typeof document !== 'undefined' ? document.cookie.match(/(?:^|; )userData=([^;]*)/) : null;
  if (!cookieMatch) return null;
  
  try {
    return JSON.parse(decodeURIComponent(cookieMatch[1]));
  } catch (e) {
    console.error("Failed to parse userData cookie", e);
    return null;
  }
}

export function clearUserDataCookies() {
  document.cookie = `userData=; path=/; Max-Age=0; SameSite=Lax`;
}

export function getUserRoleCookie() {
  const cookieMatch = typeof document !== 'undefined' ? document.cookie.match(/(?:^|; )role=([^;]*)/) : null;
  return cookieMatch ? decodeURIComponent(cookieMatch[1]) : null;
}

export function getUserCookie() {
  const cookieMatch = typeof document !== 'undefined' ? document.cookie.match(/(?:^|; )userData=([^;]*)/) : null;
  if (!cookieMatch) return null;
  
  try {
    return JSON.parse(decodeURIComponent(cookieMatch[1]));
  } catch (e) {
    console.error("Failed to parse userData cookie", e);
    return null;
  }
}

// Function to update all cookies from API validation response
export function updateCookiesFromApiResponse(apiResponse: any, days: number = 7) {
  if (!apiResponse?.data) return;
  
  // Handle login response format
  if (apiResponse.data.user && apiResponse.data.workspaces) {
    const { user, workspaces, token } = apiResponse.data;
    const workspace = workspaces?.[0];
    
    if (token) {
      setAuthTokenCookie(token, days);
    }
    
    if (workspace) {
      setWorkspaceDataCookie(apiResponse.data, days);
    }
    
    if (user) {
      const userData = {
        id: user.id,
        tenantId: workspace?.workspaceId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: workspace?.role,
        status: "Active",
        subscriptionPlan: workspace?.workspaceType,
      };
      setUserDataCookie(userData, days);
    }
  }
  // Handle validation response format
  else if (apiResponse.data.valid !== undefined) {
    const { valid, workspaceType, userEmail, userRole, userId, workspaceId } = apiResponse.data;
    
    if (valid) {
      // Update workspace data
      document.cookie = `role=${encodeURIComponent(userRole)}; path=/; Max-Age=${days * 24 * 60 * 60}; SameSite=Lax`;
      document.cookie = `userId=${encodeURIComponent(userId)}; path=/; Max-Age=${days * 24 * 60 * 60}; SameSite=Lax`;
      document.cookie = `workspaceId=${encodeURIComponent(workspaceId)}; path=/; Max-Age=${days * 24 * 60 * 60}; SameSite=Lax`;
      document.cookie = `workspaceType=${encodeURIComponent(workspaceType)}; path=/; Max-Age=${days * 24 * 60 * 60}; SameSite=Lax`;
      
      // Update user data (preserve existing firstName/lastName)
      const existingUserData = getUserDataCookie();
      const userData = {
        id: userId,
        tenantId: workspaceId,
        firstName: existingUserData?.firstName || "", // Preserve existing or empty
        lastName: existingUserData?.lastName || "", // Preserve existing or empty
        email: userEmail,
        role: userRole,
        status: "Active",
        subscriptionPlan: workspaceType,
      };
      setUserDataCookie(userData, days);
    }
  }
}