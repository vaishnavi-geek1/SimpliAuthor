import { useMutation } from '@tanstack/react-query';
import { forgotPasswordApi, ForgotPasswordPayload } from '@/features/auth/api/auth.api';

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) => forgotPasswordApi(payload),
    onError: (error) => {
      console.error('Forgot password error:', error);
    },
  });
}
