import { useMutation } from '@tanstack/react-query';
import { resetPasswordApi, ResetPasswordPayload } from '@/store/feature/api/auth';

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => resetPasswordApi(payload),
    onError: (error) => {
      console.error('Reset password error:', error);
    },
  });
}
