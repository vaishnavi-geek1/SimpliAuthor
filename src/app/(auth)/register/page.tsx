'use client';

import { useState, Suspense } from 'react';
import AuthLeftPanel from "@/components/auth/AuthLeftPanel";
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import '../auth.css';
import { Button } from '@/components/ui/button';
import { CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useRegister } from '@/hooks/use-register';
import { apiGet } from '@/lib/api-client';
import { useEffect } from 'react';
import logoUrl from "@/svg/SimpliAuthor_logo_updated.svg?url";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [validationGuid, setValidationGuid] = useState<string | null>(null);

  const [isSuccess, setIsSuccess] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  const [validationKey, setValidationKey] = useState<string | null>(null);
  const [validationValue, setValidationValue] = useState<string | null>(null);
  const [keyError, setKeyError] = useState<string | null>(null);
  const ExpirationMessage = `The promotional access associated with this link is no longer available.
But you can still register and start using the application today.`

  useEffect(() => {
    const validateParams = async () => {
      let key = searchParams.get('validation_key');
      let value = searchParams.get('validation_value');

      // Handle 'conf' parameter format
      if (!key && !value) {
        const conf = searchParams.get('conf');
        if (conf) {
          key = 'conf';
          value = conf;
        }
      }

      setValidationKey(key);
      setValidationValue(value);

      if (key && value) {
        try {
          const res: any = await apiGet(`/users/register/validate-key?validation_key=${key}&validation_value=${value}`);

          if (res.success && res?.message === 'key is valid') {
            if (res.success) {
              setValidationGuid(value);
              // toast({ title: 'Validation Successful', description: 'Your registration key is valid.' });
            } else {
              // console.error("GUID missing in valid response", res);
            }
          } else if (res?.message === 'key is invalid') {
            // toast({ variant: "destructive", title: 'Invalid Key', description: 'The registration key provided is invalid.' });
          } else if (res?.message === 'key is expired') {
            setKeyError(`This promotional offer is no longer available.\nYou can still register and begin using the app to get started today.`);
          }
        } catch (error) {
          console.error("Validation error", error);
          // If the API throws an error for invalid/expired instead of 200 with message
          // toast({ variant: "destructive", title: 'Validation Failed', description: 'Could not validate registration key.' });
        }
      }
    };

    validateParams();
  }, [searchParams, toast]);

  const RegisterSchema = z.object({
    firstName: z.string().trim().min(1, 'First name is required').max(100, 'Max 100 characters'),
    lastName: z.string().trim().min(1, 'Last name is required').max(100, 'Max 100 characters'),
    email: z.string().trim().email('Invalid email').max(255, 'Max 255 characters'),
    organizationName: z.string().trim().max(255, 'Max 255 characters').optional().or(z.literal('').transform(() => undefined)),
    address: z.string().trim().max(500, 'Max 500 characters').optional().or(z.literal('').transform(() => undefined)),
    zipCode: z.string().trim().max(6, 'Max 6 characters')
      .regex(/^[0-9-]{4,10}$/i, 'Invalid zip code').optional().or(z.literal('').transform(() => undefined)),
  });

  const form = useForm<z.infer<typeof RegisterSchema>>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      organizationName: '',
      address: '',
      zipCode: '',
    },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const registerMutation = useRegister();

  const onSubmit = async (values: z.infer<typeof RegisterSchema>) => {
    setIsLoading(true);
    setErrors({});
    try {
      const response: any = await registerMutation.mutateAsync({
        ...values,
        organizationName: values.organizationName,
        guid: validationGuid || undefined,
        validationKey: validationKey || undefined,
        validationValue: validationValue || undefined,
      });
      setRegisteredEmail(values.email);
      setIsSuccess(true);
      // toast({ title: 'Registration Successful', description: response?.message || 'You can now log in with your credentials.' });
      // setTimeout(() => {
      //   router.push('/login');
      // }, 2000);
    } catch (error: any) {
      // console.log(error,"error");
      toast({ variant: "destructive", title: 'Registration Failed', description: error?.data?.error || 'Something went wrong. Please try again.' });
    }
    finally {
      setIsLoading(false);
    }
  };


  const renderSuccessView = () => (
    <div className="auth-form-container auth-success-view" style={{ margin: 'auto', padding: '2rem 1rem' }}>
      <h2 className='text-center'>Registration Successful</h2>
      <p className="auth-forgot-password text-center">Welcome to SimpliAuthor!</p>

      <div className="auth-instruction-box">
        Your account has been created successfully.
      </div>

      <p className="auth-success-message text-center">
        Please check your email
        <strong className="auth-success-email"> {registeredEmail} </strong>
        for further instructions or login using your credentials.
      </p>

      <div className='text-center mt-6'>
        <Link href="/login" style={{ color: "#3f51b5" }} className="font-semibold text-secondary hover:underline text-center">
          Click here
        </Link> to Login
      </div>
    </div>
  );

  const renderFormView = () => (
    <>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Create Your Account</CardTitle>
        <CardDescription>
          Join SimpliAuthor and start building amazing courses today.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-2">
            <h3 className="text-lg font-semibold border-b pb-2">Your Details</h3>
            <div className="grid grid-cols-2 gap-2">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='required'>First Name</FormLabel>
                    <FormControl>
                      <Input {...field} id="firstName" maxLength={100} />
                    </FormControl>
                    <FormMessage className='errorMsg' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='required'>Last Name</FormLabel>
                    <FormControl>
                      <Input {...field} id="lastName" maxLength={100} />
                    </FormControl>
                    <FormMessage className='errorMsg' />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='required'>Email Address</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
                      <Input {...field} id="email" type="email" maxLength={255} className="pl-9" />
                    </div>
                  </FormControl>
                  <FormMessage className='errorMsg' />
                </FormItem>
              )}
            />

            <h3 className="text-lg font-semibold border-b pb-2 pt-4">Organization Details</h3>
            <FormField
              control={form.control}
              name="organizationName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Organization Name</FormLabel>
                  <FormControl>
                    <Input {...field} id="organizationName" maxLength={255} />
                  </FormControl>
                  <FormMessage className='errorMsg' />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Textarea {...field} maxLength={500} rows={2} className="min-h-[48px]" />
                  </FormControl>
                  <FormMessage className='errorMsg' />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="zipCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Zipcode</FormLabel>
                  <FormControl>
                    <Input {...field} id="zipcode" maxLength={6} />
                  </FormControl>
                  <FormMessage className='errorMsg' />
                </FormItem>
              )}
            />
            <Button variant={"secondary"} type="submit" className="w-full" disabled={isLoading || registerMutation.isPending}>
              {(isLoading || registerMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {(isLoading || registerMutation.isPending) ? 'Creating Account ...' : 'Create Account'}
            </Button>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="justify-center">
        <p className="text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" style={{ color: "#3f51b5", fontWeight: 400, fontSize: "14px" }}>
            Log in
          </Link>
        </p>
      </CardFooter>
    </>
  );

  return (
    <div className="auth-page-container">
      <AuthLeftPanel />

      <div className="auth-right-panel">
        {keyError && (
          <div className="w-[calc(100%+24px)] -ml-3 -mr-3 -mt-5 md:w-[calc(100%+48px)] md:-ml-6 md:-mr-6 md:-mt-10 bg-destructive text-destructive-foreground py-3 overflow-hidden shadow-lg mb-4 flex-shrink-0">
            <div>
              <span className="mx-4 font-semibold text-sm flex gap-2">
                <AlertCircle className="h-8 w-8" /> {ExpirationMessage}
              </span>
            </div>
          </div>
        )}
        <header className="auth-header md:pt-18">
          <div className="auth-logo">
            <Image src={logoUrl} width={250}
              height={100} alt="SimpliAuthor Logo" />
          </div>
        </header>

        <main className="auth-content-area" style={{ padding: 0 }}>
          {isSuccess ? renderSuccessView() : renderFormView()}
        </main>

        <footer className="auth-footer">
          <p>
            © Copyright {new Date().getFullYear()} SimpliAuthor
            <span className="separator">|</span>
            <Link href="/privacy" target="_blank">
              Privacy Policy
            </Link>
            <span className="separator">|</span>
            <Link href="/contact" target="_blank">
              Contact Us
            </Link>
          </p>
        </footer>
      </div>
    </div>

  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <RegisterContent />
    </Suspense>
  );
}
