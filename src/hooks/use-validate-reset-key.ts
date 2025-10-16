import { useMutation } from '@tanstack/react-query';
import { validateResetKeyApi, ValidateResetKeyPayload } from '@/store/feature/api/auth';

export function useValidateResetKey() {
  return useMutation({
    mutationFn: (payload: ValidateResetKeyPayload) => validateResetKeyApi(payload),
    onError: (error) => {
      console.error('Validate reset key error:', error);
    },
  });
}
