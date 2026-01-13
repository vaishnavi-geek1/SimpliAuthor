"use client";

import React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useActivateTenant } from '@/hooks/use-activate-tenant';
import './VerificationStatus.css';
import { AppHeader } from '@/components/course-forge/header';
import { AppFooter } from '@/components/course-forge/footer';
import Link from 'next/link';
import { clearAllAuthCookies } from '@/lib/auth';
import { Button } from '@/components/ui/button';

function VerificationForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { mutateAsync: activateTenant } = useActivateTenant();

  type Status = 'idle' | 'loading' | 'success' | 'failure';
  const [status, setStatus] = React.useState<Status>('idle');
  const [message, setMessage] = React.useState<string>('');
  const handleLogout = () => {
    clearAllAuthCookies();
  };
  React.useEffect(() => {
    const qpOtp = searchParams.get('otp');
    if (!qpOtp) {
      setStatus('failure');
      setMessage('Verification failed. Missing verification token.');
    }
  }, [searchParams]);

  const handleVerify = async () => {
    const qpOtp = searchParams.get('otp');
    if (!qpOtp) return;

    try {
      setStatus('loading');
      handleLogout();
      const res = await activateTenant(qpOtp);
      const desc = typeof res === 'object' && res && 'message' in (res as any)
        ? String((res as any).message)
        : 'Your account has been verified.';
      setMessage(desc);
      setStatus('success');
    } catch (err: any) {
      const desc = err?.message || 'Verification failed';
      setMessage(desc);
      setStatus('failure');
    }
  };

  function onContinue() {
    router.push('/login');
  }



  return (
    <div className="verification-status-container">
      <div className="status-card">
        <div className="status-content" style={{ textAlign: 'center' }}>
          {status === 'idle' && (
            <>
              <h2 className="status-title">Verify your account</h2>
              <p className="status-message">Click the button below to complete your account verification.</p>
              <Button className="mt-4 w-full" onClick={handleVerify}>Verify Me</Button>
            </>
          )}

          {status === 'loading' && (
            <>
              <h2 className="status-title">Verifying your account…</h2>
              <p className="status-message">Please wait while we verify your account.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="success-icon-container">
                <div className="check-icon-wrapper"><span className="check-icon">✓</span></div>
              </div>
              <h2 className="status-title success-title">Verification successful</h2>
              <p className="status-message">{message}</p>
              <button className="continue-button" onClick={onContinue}>Continue to Log in</button>

            </>
          )}

          {status === 'failure' && (
            <>
              <div className="fail-icon-container">
                <div className="warning-icon-wrapper">!</div>
              </div>
              <h2 className="status-title fail-title">Verification failed</h2>
              <p className="status-message">{message || 'We were unable to verify your account.'}</p>
              <div className="justify-center mt-4">
                <p className="text-sm text-muted-foreground">
                  Click here to{' '}
                  <Link href="/login" className="font-semibold text-primary hover:underline">
                    Log in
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

export default function VerificationPage() {
  return (
    <>
      <AppHeader />
      <React.Suspense fallback={<div className="verification-status-container"><div className="status-card"><div className="status-content">Loading…</div></div></div>}>
        <VerificationForm />
      </React.Suspense>
      <AppFooter />
    </>
  );
}