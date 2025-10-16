"use client";

import React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import './PasswordVerificationStatus.css';
import { AppHeader } from '@/components/course-forge/header';
import { AppFooter } from '@/components/course-forge/footer';
import Link from 'next/link';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { User, UserRole } from '@/types/course';
import { clearAllAuthCookies } from '@/lib/auth';
import { useValidateResetKey } from '@/hooks/use-validate-reset-key';
import { useToast } from '@/hooks/use-toast';

function PasswordVerificationForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [user, setUser] = useLocalStorage<User | null>("user", null);
  const [, setRole] = useLocalStorage<UserRole | null>("userRole", null);
  const { toast } = useToast();
  const validateResetKeyMutation = useValidateResetKey();

  type Status = 'idle' | 'loading' | 'success' | 'failure';
  const [status, setStatus] = React.useState<Status>('idle');
  const [message, setMessage] = React.useState<string>('');

  const handleLogout = () => {
    setRole(null);
    setUser(null);
    clearAllAuthCookies();
    try {
      localStorage.removeItem("authToken");
    } catch {}
  };

  React.useEffect(() => {
    const qpToken = searchParams.get('token');

    // If no token is present in URL, show generic failure
    if (!qpToken) {
      setStatus('failure');
      setMessage('Password reset failed. Missing reset token.');
      return;
    }

    let isActive = true;
    (async () => {
      try {
        setStatus('loading');
        handleLogout();
        
        // Call the actual API to validate the reset key
        const response = await validateResetKeyMutation.mutateAsync({ key: qpToken });
        
        if (!isActive) return;
        
        setMessage(response.message || 'Your password reset token has been verified successfully.');
        setStatus('success');
        toast({
          title: "Success",
          description: "Reset token verified successfully.",
        });
      } catch (err: any) {
        if (!isActive) return;
        const desc = err?.message || 'Password reset verification failed';
        setMessage(desc);
        setStatus('failure');
        toast({
          title: "Error",
          description: desc,
          variant: "destructive",
        });
      }
    })();

    return () => {
      isActive = false;
    };
  }, [searchParams, validateResetKeyMutation, toast]);

  function onContinue() {
    // Redirect to password reset form with the token
    const token = searchParams.get('token');
    router.push(`/reset-password?token=${token}`);
  }

  return (
    <div className="password-verification-status-container">
      <div className="status-card">
        <div className="status-content" style={{ textAlign: 'center' }}>
          {status === 'loading' && (
            <>
              <h2 className="status-title">Verifying your reset token…</h2>
              <p className="status-message">Please wait while we verify your password reset request.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="success-icon-container">
                <div className="check-icon-wrapper"><span className="check-icon">✓</span></div>
              </div>
              <h2 className="status-title success-title">Token verified successfully</h2>
              <p className="status-message">{message}</p>
              <button className="continue-button" onClick={onContinue}>Continue to Reset Password</button>
            </>
          )}

          {status === 'failure' && (
            <>
              <div className="fail-icon-container">
                <div className="warning-icon-wrapper">!</div>
              </div>
              <h2 className="status-title fail-title">Verification failed</h2>
              <p className="status-message">{message || 'We were unable to verify your password reset request.'}</p>
              <div className="justify-center mt-4">
                <p className="text-sm text-muted-foreground">
                  Click here to{' '}
                  <Link href="/password" className="font-semibold text-primary hover:underline">
                    Request a new password reset
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PasswordVerificationPage() {
  return (
    <>
      <AppHeader />
      <React.Suspense fallback={<div className="password-verification-status-container"><div className="status-card"><div className="status-content">Loading…</div></div></div>}>
        <PasswordVerificationForm />
      </React.Suspense>
      <AppFooter />
    </>
  );
}
