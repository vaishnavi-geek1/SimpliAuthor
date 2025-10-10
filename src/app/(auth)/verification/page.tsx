"use client";

import React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useActivateTenant } from '@/hooks/use-activate-tenant';
import './VerificationStatus.css';
import { AppHeader } from '@/components/course-forge/header';
import { AppFooter } from '@/components/course-forge/footer';

function VerificationForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const { mutateAsync: activateTenant, isPending } = useActivateTenant();

  const [otp, setOtp] = React.useState('');

  React.useEffect(() => {
    const qpOtp = searchParams.get('otp') || '';
    if (qpOtp && !otp) setOtp(qpOtp);
  }, [searchParams, otp]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!otp) return;
    try {
      const res = await activateTenant(otp);
      toast({ title: 'Verification successful', description: typeof res === 'object' && res && 'message' in (res as any) ? String((res as any).message) : 'Your account has been verified.' });
    } catch (err: any) {
      const message = err?.message || 'Verification failed';
      toast({ title: 'Verification failed', description: message, variant: 'destructive' as any });
    }
  }

  function onCancel() {
    router.back();
  }

  return (
    <div className="verification-status-container">
      <div className="status-card">
        <div className="status-content" style={{ textAlign: 'left' }}>
          <h2 className="status-title">Verify your account</h2>
          <p className="status-message" style={{ marginBottom: 20 }}>
            The one-time verification token from your link is prefilled below. You can edit it if needed.
          </p>
          <form onSubmit={onSubmit}>
            <label htmlFor="otp" className="status-message" style={{ display: 'block', marginBottom: 8 }}>OTP</label>
            <Input id="otp" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter verification code" />
            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
              <Button type="submit" disabled={!otp || isPending}>{isPending ? 'Submitting…' : 'Submit'}</Button>
            </div>
          </form>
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