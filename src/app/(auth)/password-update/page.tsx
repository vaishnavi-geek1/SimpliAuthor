"use client";

import React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AppHeader } from '@/components/course-forge/header';
import { AppFooter } from '@/components/course-forge/footer';
import { useResetPassword } from '@/hooks/use-reset-password';

const Schema = z.object({
  newPassword: z
    .string()
    .min(8, 'Must contain at least 8 characters.')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter.')
    .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character.'),
});

type FormInputs = z.infer<typeof Schema>;

function PasswordUpdateForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const resetPassword = useResetPassword();

  const form = useForm<FormInputs>({
    resolver: zodResolver(Schema),
    defaultValues: { newPassword: '' },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  async function onSubmit(values: FormInputs) {
    const token = searchParams.get('token');
    if (!token) {
      return;
    }
    await resetPassword.mutateAsync({ key: token, newPassword: values.newPassword });
    router.replace('/login');
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-900 p-4 font-inter">
      <div className="bg-white dark:bg-gray-800 shadow-xl rounded-xl p-6 sm:p-8 max-w-3xl mx-auto">
        <h1 className="text-lg sm:text-md font-semibold text-gray-900 dark:text-white mb-6">Update Password</h1>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <FormField
                control={form.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Enter New Password <span className="text-red-500">*</span></FormLabel>
                    <FormControl>
                      <Input {...field} type="password" placeholder="Enter New Password" maxLength={255} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="pt-2 flex justify-end">
              <Button type="submit" disabled={resetPassword.isPending}>
                {resetPassword.isPending ? 'Updating…' : 'Update Password'}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

export default function PasswordUpdatePage() {
  return (
    <>
      <AppHeader />
      <React.Suspense fallback={<div className="p-8">Loading…</div>}>
        <PasswordUpdateForm />
      </React.Suspense>
      <AppFooter />
    </>
  );
}


