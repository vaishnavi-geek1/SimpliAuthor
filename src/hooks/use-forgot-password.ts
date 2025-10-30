import { useMutation } from '@tanstack/react-query';
import { forgotPasswordApi, ForgotPasswordPayload } from '@/store/feature/api/auth';

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) => forgotPasswordApi(payload),
    onError: (error) => {
      console.error('Forgot password error:', error);
    },
  });
}
