'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useValidateTokenOnMount } from '@/features/auth/api/use-validate-token';
import { getAuthTokenCookie } from '@/lib/auth';
import { Skeleton } from '@/components/ui/skeleton';

interface TokenValidatorProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
}

/**
 * Component that validates authentication token and renders children only if valid
 * Useful for protecting routes or components that require authentication
 */
export function TokenValidator({ 
  children, 
  fallback = <TokenValidationSkeleton />, 
  redirectTo = '/login' 
}: TokenValidatorProps) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const authToken = getAuthTokenCookie();
    setToken(authToken);
  }, []);

  const { data, isLoading, error } = useValidateTokenOnMount(token);

  useEffect(() => {
    if (token && !isLoading && error) {
      // Token is invalid, redirect to login
      router.push(redirectTo);
    }
  }, [token, isLoading, error, router, redirectTo]);

  if (!token) {
    // No token, redirect to login
    router.push(redirectTo);
    return null;
  }

  if (isLoading) {
    return <>{fallback}</>;
  }

  if (error || !data?.success) {
    // Token validation failed, redirect to login
    router.push(redirectTo);
    return null;
  }

  return <>{children}</>;
}

/**
 * Default skeleton component for token validation loading state
 */
function TokenValidationSkeleton() {
  return (
    <div className="flex h-screen w-full flex-col">
      <div className="flex h-16 items-center border-b bg-background px-4">
        <Skeleton className="h-8 w-48" />
      </div>
      <div className="flex flex-1 overflow-hidden">
        <Skeleton className="hidden w-64 border-r md:block" />
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex flex-col flex-1 min-h-0 overflow-auto">
            <div className="p-8">
              <Skeleton className="h-[600px] w-full rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Hook to check if current user's token is valid
 * Returns loading state, validity, and user data
 */
export function useTokenValidation() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const authToken = getAuthTokenCookie();
    setToken(authToken);
  }, []);

  const { data, isLoading, error, refetch } = useValidateTokenOnMount(token);

  return {
    token,
    isValid: data?.success === true || data?.valid === true,
    user: data?.user,
    isLoading,
    error,
    refetch,
  };
}
