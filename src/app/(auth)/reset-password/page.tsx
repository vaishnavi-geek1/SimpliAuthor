'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useResetPassword } from '@/hooks/use-reset-password';
import { useToast } from '@/hooks/use-toast';
import { AppHeader } from '@/components/course-forge/header';
import { AppFooter } from '@/components/course-forge/footer';
import Link from 'next/link';
import Image from "next/image";
import logoUrl from "@/svg/SimpliAuthor_logo_updated.svg?url";
import './ResetPassword.css';

// Password validation schema
const ResetPasswordSchema = z.object({
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(255, 'Password must be less than 255 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type ResetPasswordFormData = z.infer<typeof ResetPasswordSchema>;

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const resetPasswordMutation = useResetPassword();
  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  const form = useForm<ResetPasswordFormData>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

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
    setToken(tokenFromUrl);
  }, [searchParams, router, toast]);

  const handleSubmit = async (values: ResetPasswordFormData) => {
    if (!token) return;

    try {
      await resetPasswordMutation.mutateAsync({
        key: token,
        newPassword: values.newPassword,
      });
      
      setIsSubmitted(true);
      toast({
        title: "Success",
        description: "Your password has been reset successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to reset password. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleGoToLogin = () => {
    router.push('/login');
  };

  // Success view
  if (isSubmitted) {
    return (
      <div className="rp-page-container">
        <div className="rp-left-panel"></div>
        <div className="rp-right-panel">
          <header className="rp-header">
            <div className="rp-logo">
              <Image
                src={logoUrl}
                alt="SimpliAuthor Logo"
                width={180}
                height={60}
                style={{ display: 'block', marginLeft: 'auto', marginRight: 'auto' }}
              />
            </div>
          </header>

          <main className="rp-content-area">
            <div className="rp-form-container rp-success-view">
              <div className="rp-success-icon-container">
                <div className="rp-check-icon-wrapper">
                  <span className="rp-check-icon">✓</span>
                </div>
              </div>
              <h2 className="rp-title">Password Reset Successful</h2>
              <p className="rp-message">
                Your password has been reset successfully. You can now log in with your new password.
              </p>
              <Button onClick={handleGoToLogin} className="rp-submit-button">
                Continue to Login
              </Button>
            </div>
          </main>

          <footer className="rp-footer">
            <p className="rp-copyright text-sm">
              © Copyright 2025 SimpliAuthor |{" "}
              <Link href="/privacy" className="underline" target="_blank">
                Privacy Policy
              </Link>{" "}
              |{" "}
              <Link href="/contact" className="underline" target="_blank">
                Contact Us
              </Link>
            </p>
          </footer>
        </div>
      </div>
    );
  }

  return (
    <div className="rp-page-container">
      <div className="rp-left-panel"></div>
      <div className="rp-right-panel">
        <header className="rp-header">
          <div className="rp-logo">
            <Image
              src={logoUrl}
              alt="SimpliAuthor Logo"
              width={180}
              height={60}
              style={{ display: 'block', marginLeft: 'auto', marginRight: 'auto' }}
            />
          </div>
        </header>

        <main className="rp-content-area">
          <div className="rp-form-container">
            <h2 className="rp-title">Reset Your Password</h2>
            <p className="rp-subtitle">Enter your new password below</p>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="rp-reset-form">
                <FormField
                  control={form.control}
                  name="newPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="required">New Password</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="password"
                          placeholder="Enter new password"
                          maxLength={255}
                        />
                      </FormControl>
                      <FormMessage className="errorMsg" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="required">Confirm Password</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="password"
                          placeholder="Confirm new password"
                          maxLength={255}
                        />
                      </FormControl>
                      <FormMessage className="errorMsg" />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="rp-submit-button"
                  disabled={resetPasswordMutation.isPending}
                >
                  {resetPasswordMutation.isPending ? 'Resetting Password...' : 'Reset Password'}
                </Button>
              </form>
            </Form>

            <div className="rp-footer-links">
              <Link href="/login" className="rp-link">
                Back to Login
              </Link>
            </div>
          </div>
        </main>

        <footer className="rp-footer">
          <p className="rp-copyright text-sm">
            © Copyright 2025 SimpliAuthor |{" "}
            <Link href="/privacy" className="underline" target="_blank">
              Privacy Policy
            </Link>{" "}
            |{" "}
            <Link href="/contact" className="underline" target="_blank">
              Contact Us
            </Link>
          </p>
        </footer>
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
