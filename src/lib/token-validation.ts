import { validateTokenApi } from '@/features/auth/api/auth.api';

/**
 * Client-side token validation utility
 * This can be used in components to validate tokens
 */
export async function validateToken(token: string) {
  try {
    const result = await validateTokenApi({ token });
    return {
      isValid: result.success === true || result.valid === true,
      user: result.user,
      message: result.message,
      data: result.data,
    };
  } catch (error: any) {
    console.error('Token validation error:', error);
    return {
      isValid: false,
      user: null,
      message: error?.message || 'Token validation failed',
      data: null,
    };
  }
}

/**
 * Check if token is valid without throwing errors
 * Returns a boolean indicating validity
 */
export async function isTokenValid(token: string): Promise<boolean> {
  try {
    const result = await validateToken(token);
    return result.isValid;
  } catch {
    return false;
  }
}

/**
 * Get user data from token validation
 * Returns user data if token is valid, null otherwise
 */
export async function getUserFromToken(token: string) {
  try {
    const result = await validateToken(token);
    return result.isValid ? result.user : null;
  } catch {
    return null;
  }
}
