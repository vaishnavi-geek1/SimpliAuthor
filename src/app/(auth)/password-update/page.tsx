// "use client";

// import React from 'react';
// import { useSearchParams, useRouter } from 'next/navigation';
// import { z } from 'zod';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
// import { Input } from '@/components/ui/input';
// import { Button } from '@/components/ui/button';
// import { AppHeader } from '@/components/layouts/header';
// import { AppFooter } from '@/components/layouts/footer';
// import { useResetPassword } from '@/features/auth/api/use-reset-password';

// const Schema = z.object({
//   newPassword: z
//     .string()
//     .min(8, 'Must contain at least 8 characters.')
//     .max(20, 'Must be less than or equal to 20 characters.')
//     .regex(/[A-Z]/, 'Must contain at least one uppercase letter.')
//     .regex(/[a-z]/, 'Must contain at least one lowercase letter.')
//     .regex(/[0-9]/, 'Must contain at least one number.')
//     .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character.'),
//   confirmPassword: z.string(),
// }).refine((data) => data.newPassword === data.confirmPassword, {
//   message: "Passwords don't match",
//   path: ["confirmPassword"],
// });

// type FormInputs = z.infer<typeof Schema>;

// function PasswordUpdateForm() {
//   const searchParams = useSearchParams();
//   const router = useRouter();
//   const resetPassword = useResetPassword();

//   const form = useForm<FormInputs>({
//     resolver: zodResolver(Schema),
//     defaultValues: { newPassword: '', confirmPassword: '' },
//     mode: 'onSubmit',
//     reValidateMode: 'onChange',
//   });

//   // For indicator and requirement card
//   const passwordValue = form.watch('newPassword') || '';
//   const hasInput = Boolean(passwordValue && passwordValue.length > 0);

//   const passwordRules = [
//     {
//       label: "8-20 characters",
//       test: (v: string) => v.length >= 8 && v.length <= 20,
//     },
//     {
//       label: "At least one uppercase letter",
//       test: (v: string) => /[A-Z]/.test(v),
//     },
//     {
//       label: "At least one lowercase letter",
//       test: (v: string) => /[a-z]/.test(v),
//     },
//     {
//       label: "At least one number",
//       test: (v: string) => /[0-9]/.test(v),
//     },
//     {
//       label: "At least one special character",
//       test: (v: string) => /[^A-Za-z0-9]/.test(v),
//     },
//   ];

//   function hexToRgba(hex: string, alpha: number) {
//     const h = hex.replace('#', '');
//     const bigint = parseInt(h, 16);
//     const r = (bigint >> 16) & 255;
//     const g = (bigint >> 8) & 255;
//     const b = bigint & 255;
//     return `rgba(${r}, ${g}, ${b}, ${alpha})`;
//   }

//   const strength = (() => {
//     const passed = passwordRules.reduce((acc, r) => acc + (r.test(passwordValue) ? 1 : 0), 0);
//     if (passed >= 3) return { label: 'Strong', textClass: 'text-green-600', baseColor: '#16a34a', widthClass: 'w-full' } as const;
//     if (passed === 2) return { label: 'Medium', textClass: 'text-yellow-600', baseColor: '#f59e0b', widthClass: 'w-2/3' } as const;
//     if (passed === 1) return { label: 'Weak', textClass: 'text-orange-600', baseColor: '#f97316', widthClass: 'w-1/2' } as const;
//     return { label: 'Weak', textClass: 'text-red-600', baseColor: '#ef4444', widthClass: 'w-1/3' } as const;
//   })();

//   async function onSubmit(values: FormInputs) {
//     const token = searchParams.get('token');
//     if (!token) {
//       return;
//     }
//     await resetPassword.mutateAsync({ key: token, newPassword: values.newPassword });
//     router.replace('/login');
//   }

//   return (
//     <div className="bg-gray-50 dark:bg-gray-900 p-4 font-inter">
//       <div className="bg-white dark:bg-gray-800 shadow-xl rounded-xl p-6 sm:p-8 max-w-3xl mx-auto">
//         <h1 className="text-lg sm:text-md font-semibold text-gray-900 dark:text-white mb-6">Forgot Password </h1>
//         <Form {...form}>
//           <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
//             {/* Two-column layout: left input + indicator, right requirements */}
//             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//               <div>
//                 <FormField
//                   control={form.control}
//                   name="newPassword"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormLabel className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Enter New Password <span className="text-red-500">*</span></FormLabel>
//                       <FormControl>
//                         <Input {...field} type="password" placeholder="Enter New Password" maxLength={255} />
//                       </FormControl>
//                       <FormMessage className="text-red-600 dark:text-red-400" />
//                     </FormItem>
//                   )}
//                 />
//                 {/* Confirm password */}
//                 <div className="mt-4">
//                   <FormField
//                     control={form.control}
//                     name="confirmPassword"
//                     render={({ field }) => (
//                       <FormItem>
//                         <FormLabel className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reenter New Password <span className="text-red-500">*</span></FormLabel>
//                         <FormControl>
//                           <Input {...field} type="password" placeholder="Reenter New Password" maxLength={255} />
//                         </FormControl>
//                         <FormMessage className="text-red-600 dark:text-red-400" />
//                       </FormItem>
//                     )}
//                   />
//                 </div>
//                 {/* Indicator below */}
//                 <div className="mt-4">
//                   <div className="flex items-center justify-between text-sm mb-1">
//                     <span className="text-gray-700 dark:text-gray-300">Password Indicator</span>
//                     <span className={`font-semibold ${strength.textClass}`}>{strength.label}</span>
//                   </div>
//                   <div className="h-4 w-full bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
//                     <div
//                       className={`h-4 ${strength.widthClass}`}
//                       style={{
//                         backgroundImage: `repeating-linear-gradient(45deg, ${hexToRgba(strength.baseColor, 0.9)} 0, ${hexToRgba(strength.baseColor, 0.9)} 10px, ${hexToRgba(strength.baseColor, 0.7)} 10px, ${hexToRgba(strength.baseColor, 0.7)} 20px)`,
//                         transition: 'width 200ms ease',
//                         borderRadius: '9999px',
//                       }}
//                     />
//                   </div>
//                 </div>
//               </div>

//               {/* Requirements card */}
//               <div className="p-4 border rounded-lg bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
//                 <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Password must meet the following requirements:</h3>
//                 <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
//                   {passwordRules.map((rule, idx) => {
//                     const passed = hasInput && rule.test(passwordValue);
//                     return (
//                       <li key={idx} className="flex items-start gap-2">
//                         <span className="mt-0.5">
//                           {passed ? (
//                             <svg width="16" height="16" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
//                               <circle cx="10" cy="10" r="9" fill="#15803d" />
//                               <path d="M6 10.5l2.5 2.5L14 8" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
//                             </svg>
//                           ) : (
//                             <svg width="8" height="8" viewBox="0 0 8 8" className="fill-gray-400 dark:fill-gray-500 mt-1">
//                               <circle cx="4" cy="4" r="4" />
//                             </svg>
//                           )}
//                         </span>
//                         <span>{rule.label}</span>
//                       </li>
//                     );
//                   })}
//                 </ul>
//               </div>
//             </div>

//             <div className="pt-2 flex justify-end">
//               <Button type="submit" disabled={resetPassword.isPending}>
//                 {resetPassword.isPending ? 'Updating…' : 'Update Password'}
//               </Button>
//             </div>
//           </form>
//         </Form>
//       </div>
//     </div>
//   );
// }

// export default function PasswordUpdatePage() {
//   return (
//     <div className="min-h-screen flex flex-col">
//       <AppHeader />
//       <div className="flex-1">
//         <React.Suspense fallback={<div className="p-8">Loading…</div>}>
//           <PasswordUpdateForm />
//         </React.Suspense>
//       </div>
//       <AppFooter />
//     </div>
//   );
// }

"use client";

import React, { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/layouts/header";
import { AppFooter } from "@/components/layouts/footer";
import { useResetPassword } from "@/features/auth/api/use-reset-password";
import { Eye, EyeIcon, EyeOff, EyeOffIcon, Lock } from "lucide-react";

const Schema = z
  .object({
    newPassword: z
      .string()
      .min(8, "Must contain at least 8 characters.")
      .max(20, "Must be less than or equal to 20 characters.")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter.")
      .regex(/[a-z]/, "Must contain at least one lowercase letter.")
      .regex(/[0-9]/, "Must contain at least one number.")
      .regex(/[^A-Za-z0-9]/, "Must contain at least one special character."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type FormInputs = z.infer<typeof Schema>;

function PasswordUpdateForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const resetPassword = useResetPassword();

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<FormInputs>({
    resolver: zodResolver(Schema),
    defaultValues: { newPassword: "", confirmPassword: "" },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const passwordValue = form.watch("newPassword") || "";
  const hasInput = Boolean(passwordValue && passwordValue.length > 0);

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
    { label: "At least one number", test: (v: string) => /[0-9]/.test(v) },
    {
      label: "At least one special character",
      test: (v: string) => /[^A-Za-z0-9]/.test(v),
    },
  ];

  function hexToRgba(hex: string, alpha: number) {
    const h = hex.replace("#", "");
    const bigint = parseInt(h, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  const strength = (() => {
    const passed = passwordRules.reduce(
      (acc, r) => acc + (r.test(passwordValue) ? 1 : 0),
      0
    );
    if (passed >= 3)
      return {
        label: "Strong",
        textClass: "text-green-600",
        baseColor: "#16a34a",
        widthClass: "w-full",
      } as const;
    if (passed === 2)
      return {
        label: "Medium",
        textClass: "text-yellow-600",
        baseColor: "#f59e0b",
        widthClass: "w-2/3",
      } as const;
    if (passed === 1)
      return {
        label: "Weak",
        textClass: "text-orange-600",
        baseColor: "#f97316",
        widthClass: "w-1/2",
      } as const;
    return {
      label: "Weak",
      textClass: "text-red-600",
      baseColor: "#ef4444",
      widthClass: "w-1/3",
    } as const;
  })();

  async function onSubmit(values: FormInputs) {
    const token = searchParams.get("token");
    if (!token) return;
    await resetPassword.mutateAsync({
      key: token,
      newPassword: values.newPassword,
    });
    router.replace("/login");
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-900 p-4 font-inter">
      <div className="bg-white dark:bg-gray-800 shadow-xl rounded-xl p-6 sm:p-8 max-w-3xl mx-auto">
        <h1 className="text-lg sm:text-md font-semibold text-gray-900 dark:text-white mb-6">
          Forgot Password
        </h1>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                {/* New Password */}
                <FormField
                  control={form.control}
                  name="newPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Enter New Password{" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground z-10" />
                          <Input
                            {...field}
                            type={showNewPassword ? "text" : "password"}
                            placeholder="Enter New Password"
                            maxLength={255}
                            className="pl-9 pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword((prev) => !prev)}
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            aria-label={
                              showConfirmPassword
                                ? "Hide confirmation password"
                                : "Show confirmation password"
                            }
                          >
                            {showNewPassword ? (
                              <EyeOffIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                            ) : (
                              <EyeIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                            )}
                          </button>
                        </div>
                        {/* <div className="relative">
                          <Input
                            {...field}
                            type={showNewPassword ? "text" : "password"}
                            placeholder="Enter New Password"
                            maxLength={255}
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword((prev) => !prev)}
                            className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                          >
                            {showNewPassword ? (
                              <EyeOff size={18} />
                            ) : (
                              <Eye size={18} />
                            )}
                          </button>
                        </div> */}
                      </FormControl>
                      <FormMessage className="text-red-600 dark:text-red-400" />
                    </FormItem>
                  )}
                />

                {/* Confirm Password */}
                <div className="mt-4">
                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Confirm New Password{" "}
                          <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground z-10" />
                            <Input
                              {...field}
                              type={showConfirmPassword ? "text" : "password"}
                              placeholder="Confirm New Password"
                              maxLength={255}
                              className="pl-9 pr-10"
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword((v) => !v)}
                              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                              aria-label={
                                showConfirmPassword
                                  ? "Hide confirmation password"
                                  : "Show confirmation password"
                              }
                            >
                              {showConfirmPassword ? (
                                <EyeOffIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                              ) : (
                                <EyeIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                              )}
                            </button>
                          </div>
                          {/* <div className="relative">
                            <Input
                              {...field}
                              type={showConfirmPassword ? "text" : "password"}
                              placeholder="Reenter New Password"
                              maxLength={255}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowConfirmPassword((prev) => !prev)
                              }
                              className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                            >
                              {showConfirmPassword ? (
                                <EyeOff size={18} />
                              ) : (
                                <Eye size={18} />
                              )}
                            </button>
                          </div> */}
                        </FormControl>
                        <FormMessage className="text-red-600 dark:text-red-400" />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Password Strength */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-700 dark:text-gray-300">
                      Password Indicator
                    </span>
                    <span className={`font-semibold ${strength.textClass}`}>
                      {strength.label}
                    </span>
                  </div>
                  <div className="h-4 w-full bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                    <div
                      className={`h-4 ${strength.widthClass}`}
                      style={{
                        backgroundImage: `repeating-linear-gradient(45deg, ${hexToRgba(
                          strength.baseColor,
                          0.9
                        )} 0, ${hexToRgba(
                          strength.baseColor,
                          0.9
                        )} 10px, ${hexToRgba(
                          strength.baseColor,
                          0.7
                        )} 10px, ${hexToRgba(strength.baseColor, 0.7)} 20px)`,
                        transition: "width 200ms ease",
                        borderRadius: "9999px",
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Password Requirements */}
              <div className="p-4 border rounded-lg bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                  Password must meet the following requirements:
                </h3>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  {passwordRules.map((rule, idx) => {
                    const passed = hasInput && rule.test(passwordValue);
                    return (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-0.5">
                          {passed ? (
                            <svg width="16" height="16" viewBox="0 0 20 20">
                              <circle cx="10" cy="10" r="9" fill="#15803d" />
                              <path
                                d="M6 10.5l2.5 2.5L14 8"
                                stroke="#fff"
                                strokeWidth="2"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          ) : (
                            <svg
                              width="8"
                              height="8"
                              viewBox="0 0 8 8"
                              className="fill-gray-400 dark:fill-gray-500 mt-1"
                            >
                              <circle cx="4" cy="4" r="4" />
                            </svg>
                          )}
                        </span>
                        <span>{rule.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button variant={"secondary"} type="submit" disabled={resetPassword.isPending}>
                {resetPassword.isPending ? "Updating…" : "Update Password"}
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
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="flex-1">
        <React.Suspense fallback={<div className="p-8">Loading…</div>}>
          <PasswordUpdateForm />
        </React.Suspense>
      </div>
      <AppFooter />
    </div>
  );
}
