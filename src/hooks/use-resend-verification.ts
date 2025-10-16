import { useMutation } from '@tanstack/react-query';
import { resendVerificationApi, ResendVerificationPayload } from '@/store/feature/api/auth';

export function useResendVerification() {
  return useMutation({
    mutationFn: (payload: ResendVerificationPayload) => resendVerificationApi(payload),
    onError: (error) => {
      console.error('Resend verification error:', error);
    },
  });
}
