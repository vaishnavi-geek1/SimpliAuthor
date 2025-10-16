"use client";

import React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useActivateTenant } from '@/hooks/use-activate-tenant';
import './VerificationStatus.css';
import { AppHeader } from '@/components/course-forge/header';
import { AppFooter } from '@/components/course-forge/footer';
import Link from 'next/link';
import { useCookie } from '@/hooks/use-cookie';
import { User, UserRole } from '@/types/course';
import { clearAllAuthCookies } from '@/lib/auth';
import { useResendVerification } from '@/hooks/use-resend-verification';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

// Email validation schema
const EmailSchema = z.object({
  email: z.string().trim().email('Invalid email').max(255, 'Max 255 characters'),
});

type EmailFormData = z.infer<typeof EmailSchema>;

function VerificationForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { mutateAsync: activateTenant } = useActivateTenant();
<<<<<<< Updated upstream
  const [user, setUser] = useLocalStorage<User | null>("user", null);
  const [, setRole] = useLocalStorage<UserRole | null>("userRole", null);
  const { toast } = useToast();
  const resendVerificationMutation = useResendVerification();
=======
  const [user, setUser] = useCookie<User | null>("userData", null);
  const [, setRole] = useCookie<UserRole | null>("role", null);
>>>>>>> Stashed changes

  type Status = 'idle' | 'loading' | 'success' | 'failure' | 'resend';
  const [status, setStatus] = React.useState<Status>('idle');
  const [message, setMessage] = React.useState<string>('');
  const [showResendForm, setShowResendForm] = React.useState(false);

  const resendForm = useForm<EmailFormData>({
    resolver: zodResolver(EmailSchema),
    defaultValues: { email: '' },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });
  const handleLogout = () => {
    setRole(null);
    setUser(null);
    clearAllAuthCookies();
    try {
      localStorage.removeItem("authToken");
    } catch {}
  };
  React.useEffect(() => {
    const qpOtp = searchParams.get('otp');

    // If no OTP is present in URL, show resend form
    if (!qpOtp) {
      setStatus('resend');
      setMessage('No verification token found. Please resend the verification email.');
      setShowResendForm(true);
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

  const handleResendVerification = async (values: EmailFormData) => {
    try {
      await resendVerificationMutation.mutateAsync({ email: values.email });
      toast({
        title: "Success",
        description: "Verification email has been resent. Please check your inbox.",
      });
      setShowResendForm(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to resend verification email. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleShowResendForm = () => {
    setShowResendForm(true);
    setStatus('resend');
  };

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
              <div className="justify-center mt-4 space-y-3">
                <Button 
                  onClick={handleShowResendForm}
                  variant="outline"
                  className="w-full"
                >
                  Resend Verification Email
                </Button>
                <p className="text-sm text-muted-foreground">
                  Click here to{' '}
                  <Link href="/login" className="font-semibold text-primary hover:underline">
                    Log in
                  </Link>
                </p>
              </div>
            </>
          )}

          {status === 'resend' && (
            <>
              <div className="fail-icon-container">
                <div className="warning-icon-wrapper">!</div>
              </div>
              <h2 className="status-title fail-title">Resend Verification Email</h2>
              <p className="status-message">Enter your email address to resend the verification email.</p>
              
              <Form {...resendForm}>
                <form onSubmit={resendForm.handleSubmit(handleResendVerification)} className="mt-6 space-y-4">
                  <FormField
                    control={resendForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input {...field} type="email" placeholder="Enter your email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex gap-3">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowResendForm(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={resendVerificationMutation.isPending}
                      className="flex-1"
                    >
                      {resendVerificationMutation.isPending ? 'Sending...' : 'Resend Email'}
                    </Button>
                  </div>
                </form>
              </Form>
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