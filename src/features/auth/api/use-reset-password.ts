import { useMutation } from '@tanstack/react-query';
import { resetPasswordApi, ResetPasswordPayload } from '@/features/auth/api/auth.api';

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => resetPasswordApi(payload),
    onError: (error) => {
      console.error('Reset password error:', error);
    },
  });
}
