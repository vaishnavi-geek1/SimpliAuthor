"use client";

import React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useActivateTenant } from '@/hooks/use-activate-tenant';
import './VerificationStatus.css';
import { AppHeader } from '@/components/course-forge/header';
import { AppFooter } from '@/components/course-forge/footer';
import Link from 'next/link';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { User, UserRole } from '@/types/course';
import { clearAllAuthCookies } from '@/lib/auth';

function VerificationForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { mutateAsync: activateTenant } = useActivateTenant();
  const [user, setUser] = useLocalStorage<User | null>("user", null);
  const [, setRole] = useLocalStorage<UserRole | null>("userRole", null);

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
    router.replace("/login");
  };
  React.useEffect(() => {
    const qpOtp = searchParams.get('otp');

    // If no OTP is present in URL, show generic failure
    if (!qpOtp) {
      setStatus('failure');
      setMessage('Verification failed. Missing verification token.');
      return;
    }

    let isActive = true;
    (async () => {
      try {
        setStatus('loading');
        handleLogout();
        const res = await activateTenant(qpOtp);
        if (!isActive) return;
        const desc = typeof res === 'object' && res && 'message' in (res as any)
          ? String((res as any).message)
          : 'Your account has been verified.';
        setMessage(desc);
        setStatus('success');
      } catch (err: any) {
        if (!isActive) return;
        const desc = err?.message || 'Verification failed';
        setMessage(desc);
        setStatus('failure');
      }
    })();

    return () => {
      isActive = false;
    };
  }, [searchParams, activateTenant]);

  function onContinue() {
    router.push('/login');
  }

  return (
    <div className="verification-status-container">
      <div className="status-card">
        <div className="status-content" style={{ textAlign: 'center' }}>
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