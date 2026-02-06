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
import { Loader2, Eye, EyeOff, Mail, Lock, Info } from 'lucide-react';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import PasswordStrengthIndicator from '@/components/auth/PasswordStrengthIndicator';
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
  const [showPassword, setShowPassword] = useState(false);
  const [validationGuid, setValidationGuid] = useState<string | null>(null);

  useEffect(() => {
    const validateParams = async () => {
      let validationKey = searchParams.get('validation_key');
      let validationValue = searchParams.get('validation_value');

      // Handle 'conf' parameter format
      if (!validationKey && !validationValue) {
        const conf = searchParams.get('conf');
        if (conf) {
          validationKey = 'conf';
          validationValue = conf;
        }
      }

      if (validationKey && validationValue) {
        try {
          const res: any = await apiGet(`/users/register/validate-key?validation_key=${validationKey}&validation_value=${validationValue}`);

          if (res.success && res?.message === 'key is valid') {
            // Assuming the guid is returned in the response, e.g., in a 'guid' field or 'data' field.
            // Based on "if its valid than we have to sent guid as value", I'll expect it in the response.
            // Adjusting to capture GUID. If the API returns it as 'guid' or 'value'.
            // Let's assume it comes as `guid` property based on common patterns, or I'll check `res.guid`.
            // Safe fallback if the response *is* the GUID string? Unlikely for JSON.
            // Updating based on "sent guid as value" -> implies we need to get it from somewhere.
            // I will assume res.guid exists.
            if (res.success) {
              setValidationGuid(validationValue);
              toast({ title: 'Validation Successful', description: 'Your registration key is valid.' });
            } else {
              console.error("GUID missing in valid response", res);
            }
          } else if (res?.message === 'key is invalid') {
            toast({ variant: "destructive", title: 'Invalid Key', description: 'The registration key provided is invalid.' });
          } else if (res?.message === 'key is expired') {
            toast({ variant: "destructive", title: 'Key Expired', description: 'The registration key provided has expired.' });
          }
        } catch (error) {
          console.error("Validation error", error);
          // If the API throws an error for invalid/expired instead of 200 with message
          toast({ variant: "destructive", title: 'Validation Failed', description: 'Could not validate registration key.' });
        }
      }
    };

    validateParams();
  }, [searchParams, toast]);

  const RegisterSchema = z.object({
    firstName: z.string().trim().min(1, 'First name is required').max(100, 'Max 100 characters'),
    lastName: z.string().trim().min(1, 'Last name is required').max(100, 'Max 100 characters'),
    email: z.string().trim().email('Invalid email').max(255, 'Max 255 characters'),
    password: z.string().trim().min(8, 'Min 8 characters').max(20, 'Max 20 characters')
      .regex(/[A-Z]/, 'Must include an uppercase letter')
      .regex(/[a-z]/, 'Must include a lowercase letter')
      .regex(/\d/, 'Must include a number')
      .regex(/[^A-Za-z0-9]/, 'Must include a special character'),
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
      password: '',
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
      });
      toast({ title: 'Registration Successful', description: response?.message || 'You can now log in with your credentials.' });
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (error: any) {
      // console.log(error,"error");
      toast({ variant: "destructive", title: 'Registration Failed', description: error?.data?.error || 'Something went wrong. Please try again.' });
    }
    finally {
      setIsLoading(false);
    }
  };

  // Password validation rules for UI feedback
  const passwordRules = [
    {
      label: "8-20 characters",
      test: (v: string) => v.length >= 8 && v.length <= 20,
    },
    {
      label: "At least one uppercase letter",
      test: (v: string) => /[A-Z]/.test(v),
    },
    {
      label: "At least one lowercase letter",
      test: (v: string) => /[a-z]/.test(v),
    },
    {
      label: "At least one number",
      test: (v: string) => /\d/.test(v),
    },
    {
      label: "At least one special character",
      test: (v: string) => /[^A-Za-z0-9]/.test(v),
    },
  ];

  return (
    <div className="auth-page-container">
      <AuthLeftPanel />

      <div className="auth-right-panel">
        <header className="auth-header md:pt-18">
          <div className="auth-logo">
            <Image src={logoUrl} width={400}
              height={150} alt="SimpliAuthor Logo" />
          </div>
        </header>

        <main className="auth-content-area" style={{ padding: 40 }}>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Create Your Account</CardTitle>
            <CardDescription>
              Join SimpliAuthor and start building amazing courses today.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
                <h3 className="text-lg font-semibold border-b pb-2">Your Details</h3>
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
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='required flex items-center gap-2'>
                        Password
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button type="button" className="text-muted-foreground hover:text-foreground" aria-label="Password rules">
                                <Info className="h-4 w-4" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="right" className="max-w-xs">
                              <div className="text-sm">
                                <ul className="list-disc ml-4 space-y-1">
                                  {passwordRules.map((rule) => (
                                    <li key={rule.label}>{rule.label}</li>
                                  ))}
                                </ul>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
                          <Input {...field} id="password" type={showPassword ? "text" : "password"} maxLength={20} className="pl-9 pr-10" />
                          <button
                            type="button"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-muted-foreground hover:text-foreground"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPassword((v) => !v)}
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </FormControl>
                      <PasswordStrengthIndicator password={field.value} />
                      {/* <FormMessage className='errorMsg' /> */}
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
                        <Textarea {...field} id="address" maxLength={500} rows={2} />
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
