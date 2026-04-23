import { useMutation, useQuery } from '@tanstack/react-query';
import { validateTokenApi, ValidateTokenPayload } from '@/features/auth/api/auth.api';

export function useValidateToken() {
  return useMutation({
    mutationFn: (payload: ValidateTokenPayload) => validateTokenApi(payload),
    onError: (error) => {
      console.error('Validate token error:', error);
    },
  });
}

// Hook for validating token on component mount
export function useValidateTokenOnMount(token: string | null) {
  return useQuery({
    queryKey: ['validateToken', token],
    queryFn: () => validateTokenApi({ token: token! }),
    enabled: !!token,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}
