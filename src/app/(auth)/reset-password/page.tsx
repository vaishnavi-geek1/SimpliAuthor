'use client';

import React, { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { AppHeader } from '@/components/course-forge/header';
import { AppFooter } from '@/components/course-forge/footer';
import './ResetPassword.css';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  
  useEffect(() => {
    const tokenFromUrl = searchParams.get('token');
    if (!tokenFromUrl) {
      toast({
        title: "Error",
        description: "No reset token found. Please request a new password reset.",
        variant: "destructive",
      });
      router.push('/password');
      return;
    }
    
    // Redirect to password-verification to validate the token first
    router.replace(`/password-verification?token=${tokenFromUrl}`);
  }, [searchParams, router, toast]);

  return (
    <div className="rp-page-container">
      <div className="rp-right-panel">
        <div className="rp-content-area">
          <div className="rp-form-container">
            <h2 className="rp-title">Redirecting...</h2>
            <p className="rp-subtitle">Please wait while we verify your reset token.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <>
      <AppHeader />
      <React.Suspense fallback={<div className="rp-page-container"><div className="rp-right-panel"><div className="rp-content-area">Loading…</div></div></div>}>
        <ResetPasswordForm />
      </React.Suspense>
      <AppFooter />
    </>
  );
}
