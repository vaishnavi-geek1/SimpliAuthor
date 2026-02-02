'use client';
import { useState } from 'react';
import { z } from 'zod';
import '../auth.css';
import Image from "next/image";
import logoUrl from "@/svg/SimpliAuthor_logo_updated.svg?url";
import Link from "next/link";
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForgotPassword } from '@/hooks/use-forgot-password';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Mail } from 'lucide-react';



// Define the Zod Schema for email validation (same style as register)
const EmailSchema = z.object({
  email: z.string().trim().email('Invalid email').max(255, 'Max 255 characters'),
});

type FormData = z.infer<typeof EmailSchema>;

const ForgotPassword = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const { toast } = useToast();
  const forgotPasswordMutation = useForgotPassword();

  const form = useForm<FormData>({
    resolver: zodResolver(EmailSchema),
    defaultValues: { email: '' },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const handleSubmit = async (values: FormData) => {
    try {
      const response = await forgotPasswordMutation.mutateAsync({ email: values.email });

      // Additional check for business logic errors (in case API client doesn't catch them)
      if (response && typeof response === 'object') {
        const rawMsg = (response as any).message || (response as any).data || "";
        // Check for success field
        if ('success' in response && response.success === false) {
          toast({
            title: "Error",
            description: response.message || "Email address not found. Please check your email and try again.",
            variant: "destructive",
          });
          return;
        }

        // Check for error indicators in the response
        if (('message' in response && typeof response.message === 'string') || ('data' in response && typeof (response as any).data === 'string')) {
          const raw = (response as any).message || (response as any).data;
          const message = (raw as string).toLowerCase();
          if (
            message.includes('not found') ||
            message.includes('invalid') ||
            message.includes('does not exist') ||
            message.includes('not active') ||
            message.includes('inactive') ||
            message.includes('deactivated') ||
            message.includes('disabled') ||
            message.includes('blocked')
          ) {
            toast({
              title: "Error",
              description: raw,
              variant: "destructive",
            });
            return;
          }
        }
      }

      setSubmittedEmail(values.email);
      setIsSubmitted(true);
      toast({
        title: "Success",
        description: (response as any)?.message || (response as any)?.data || "Password reset instructions have been sent to your email.",
        variant: "success" as any,
      });
    } catch (error: any) {
      console.error('Forgot password error:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to send password reset instructions. Please try again.",
        variant: "destructive",
      });
    }
  };

  // --- RENDER SUCCESS VIEW ---
  const renderSuccessView = () => (
    <div className="auth-form-container auth-success-view">
      <h2 className='text-center'>Login Assistance</h2>
      <p className="auth-forgot-password text-center">Forgot your password?</p>

      {/* Instruction Box */}
      <div className="auth-instruction-box">
        Password reset instructions will be sent to your email address.
      </div>

      {/* Success Message */}
      <p className="auth-success-message">
        Instructions on how to reset your password have been sent to
        <strong className="auth-success-email"> {submittedEmail}</strong>.
      </p>

      {/* Login Link */}
      <div className='text-center'>
        <Link href="/login" className="font-semibold text-secondary hover:underline text-center">
          Click here
        </Link> to Login
      </div>
    </div>
  );

  // --- RENDER FORM VIEW (Original) ---
  const renderFormView = () => (
    <div className="auth-form-container">
      <h2 className='text-center '>Login Assistance</h2>
      <p className="auth-forgot-password text-center">Forgot your password?</p>

      <div className="auth-instruction-box">
        Password reset instructions will be sent to your email address.
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="auth-reset-form">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className='required flex items-start'>Primary Email</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Mail className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
                    <Input {...field} id="primary-email" type="email" placeholder="Enter email" maxLength={255} className="!pl-9" />
                  </div>
                </FormControl>
                <FormMessage className='errorMsg' />
              </FormItem>
            )}
          />

          <Button
            variant={"secondary"}
            type="submit"
            className="mt-4 w-full mb-10"
            disabled={forgotPasswordMutation.isPending}
          >
            {forgotPasswordMutation.isPending ? 'Sending...' : 'Send Instructions'}
          </Button>
        </form>
      </Form>

      <div className='text-center'>
        <Link href="/login" className="font-semibold text-secondary hover:underline text-center">
          Click here
        </Link> to Login
      </div>

      {/* Additional Help */}
      <div className="auth-additional-help">
        <p className="auth-help-text">
          Need help? Check your spam folder or contact support if you continue to have issues.
        </p>
      </div>
    </div>
  );

  return (
    <div className="auth-page-container">
      <div className="auth-left-panel ">
        <div className="auth-left-inner">
          <h2 className="auth-left-heading" style={{ visibility: 'hidden', height: 0 }}>visual</h2>
        </div>
      </div>

      <div className="auth-right-panel">
        <header className="auth-header">
          <div className="auth-logo">
            <Image
              src={logoUrl}
              alt="SimpliAuthor Logo"
              width={180}
              height={60}
              style={{ display: 'block', marginLeft: 'auto', marginRight: 'auto' }}
            />
          </div>
        </header>

        <main className="auth-content-area">
          {isSubmitted ? renderSuccessView() : renderFormView()}
        </main>

        <footer className="auth-footer">
          <p className="text-sm">
            © Copyright {new Date().getFullYear()} SimpliAuthor |{" "}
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
};

export default ForgotPassword;