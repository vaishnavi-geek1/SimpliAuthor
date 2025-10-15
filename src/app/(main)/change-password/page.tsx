'use client';
import React, { useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useChangePassword } from '@/hooks/use-login';


const PasswordSchema = z.object({
  currentPassword: z.string().min(1, { message: "Please enter your existing password." }),
  newPassword: z.string()
    .min(8, { message: "Password must be at least 8 characters long." })
    .max(20, { message: "Password must be less than 20 characters." }) 
    .regex(/[a-z]/, { message: "Must contain at least one lowercase letter." })
    .regex(/[A-Z]/, { message: "Must contain at least one uppercase letter." })
    .regex(/[0-9]/, { message: "Must contain at least one number." })
    .regex(/[^A-Za-z0-9]/, { message: "Must contain at least one special character." }), 
  
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"], 
});

type PasswordFormInputs = z.infer<typeof PasswordSchema>;



const LockIcon = () => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className="text-gray-600 dark:text-gray-400"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);


const EyeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);


const EyeOffIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7c.72 0 1.43-.09 2.12-.22" />
    <line x1="2" x2="22" y1="2" y2="22" />
  </svg>
);


export default function ResetPassword() {
  const { register, handleSubmit, formState: { errors }, watch, reset } = useForm<PasswordFormInputs>({
    resolver: zodResolver(PasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    }
  });

  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false); // State for controlling the tooltip visibility
  const [showCurrentPassword, setShowCurrentPassword] = useState(false); // toggle Existing Password visibility
  const [showNewPassword, setShowNewPassword] = useState(false); // State for toggling New Password visibility
  const [showConfirmPassword, setShowConfirmPassword] = useState(false); // State for toggling Confirm Password visibility

  const changePassword = useChangePassword();


  const passwordValue = watch("newPassword") || ""; // Watch the newPassword field for dynamic checks
  const hasInput = Boolean(passwordValue && passwordValue.length > 0);

  const passwordRules = [
    {
      label: "8-20 characters",
      test: (v: string) => v.length >= 8 && v.length <= 20,
    },
    {
      label: "At least one uppercase letter (A-Z)",
      test: (v: string) => /[A-Z]/.test(v),
    },
    {
      label: "At least one lowercase letter (a-z)",
      test: (v: string) => /[a-z]/.test(v),
    },
    {
      label: "At least one number (0-9)",
      test: (v: string) => /[0-9]/.test(v),
    },
    {
      label: "At least one special character",
      test: (v: string) => /[^A-Za-z0-9]/.test(v),
    },
  ];
  
  function hexToRgba(hex: string, alpha: number) {
    const h = hex.replace('#', '');
    const bigint = parseInt(h, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  const strength = (() => {
    const passed = passwordRules.reduce((acc, r) => acc + (r.test(passwordValue) ? 1 : 0), 0);
    if (passed >= 4) {
      return { label: 'Strong', textClass: 'text-green-600', baseColor: '#16a34a', widthClass: 'w-full' };
    }
    if (passed === 3) {
      return { label: 'Medium', textClass: 'text-yellow-600', baseColor: '#f59e0b', widthClass: 'w-2/3' };
    }
    if (passed === 2) {
      return { label: 'Weak', textClass: 'text-orange-600', baseColor: '#f97316', widthClass: 'w-1/2' };
    }
    return { label: 'Weak', textClass: 'text-red-600', baseColor: '#ef4444', widthClass: 'w-1/3' };
  })();

  const passwordPolicy = [
    "Minimum 8 and maximum 20 characters long.",
    "Must contain at least one lowercase letter (a-z).",
    "Must contain at least one uppercase letter (A-Z).",
    "Must contain at least one number (0-9).",
    "Must contain at least one special character (e.g., !@#$%)."
  ];

  const onSubmit = async (data: PasswordFormInputs) => {
    setSubmissionStatus('idle');
    setSubmissionError(null);
    try {
      await changePassword.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword,
      });
    setSubmissionStatus('success');
      // Clear inputs after successful submission
      reset({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      const message = err?.message || 'Failed to change password.';
      setSubmissionError(message);
      setSubmissionStatus('error');
    }
  };

  return (
    <div className=" bg-gray-50 dark:bg-gray-900  p-4 font-inter">
      <div className=" bg-white dark:bg-gray-800 shadow-xl rounded-xl p-6 sm:p-8 space-y-8">
        
        {/* Header Section */}
        <div className="flex items-center space-x-3 border-b border-gray-200 dark:border-gray-700 pb-6">
          <LockIcon />
          <h1 className="text-lg sm:text-md font-semibold text-gray-900 dark:text-white">
            Change Your Password
          </h1>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Existing + New Password Field + Requirements panel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 items-start gap-4">
              {/* Existing Password (left column) */}
              <label
                htmlFor="currentPassword"
                className="pt-2 text-sm font-medium text-gray-700 dark:text-gray-300 sm:col-span-1"
              >
                Enter existing Password <span className="text-red-500">*</span>
              </label>
              <div className="sm:col-span-2">
                <div className="flex items-center space-x-2">
                  <input
                    id="currentPassword"
                    type={showCurrentPassword ? "text" : "password"}
                    {...register("currentPassword")}
                    disabled={changePassword.isPending}
                    className={`flex-grow px-3 py-2 border rounded-md shadow-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500
                      ${errors.currentPassword ? 'border-red-500' : 'border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(v => !v)}
                    className="p-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
                    aria-label={showCurrentPassword ? "Hide existing password" : "Show existing password"}
                  >
                    {showCurrentPassword ? (
                      <EyeOffIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    ) : (
                      <EyeIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    )}
                  </button>
                </div>
                {errors.currentPassword && (
                  <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400">
                    {errors.currentPassword.message}
                  </p>
                )}
              </div>

              {/* New Password */}
              <label
                htmlFor="newPassword"
                className="pt-2 text-sm font-medium text-gray-700 dark:text-gray-300 sm:col-span-1"
              >
                New Password <span className="text-red-500">*</span>
              </label>
              <div className="sm:col-span-2">
                <div className="flex items-center space-x-2"> {/* Added flex container */}
                  <input
                    id="newPassword"
                    type={showNewPassword ? "text" : "password"} // Dynamic type
                    {...register("newPassword")}
                    disabled={changePassword.isPending}
                    className={`flex-grow px-3 py-2 border rounded-md shadow-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500
                      ${errors.newPassword ? 'border-red-500' : 'border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white'}`}
                  />
                  {/* Toggle Button */}
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(v => !v)}
                    className="p-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                  >
                    {showNewPassword ? (
                      <EyeOffIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    ) : (
                      <EyeIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    )}
                  </button>
                </div>
               
                {/* General Zod error message (appears on submit if validation fails) */}
                {errors.newPassword && (
                  <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400">
                    {/* Display the top-level error message from Zod */}
                    {errors.newPassword.message}
                  </p>
                )}
              </div>
              
              {/* Confirm Password */}
              <label
                  htmlFor="confirmPassword"
                  className="pt-2 text-sm font-medium text-gray-700 dark:text-gray-300 sm:col-span-1"
                >
                  Reenter New Password <span className="text-red-500">*</span>
                </label>
                <div className="sm:col-span-2">

                  <div className="flex items-center space-x-2">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      {...register("confirmPassword")}
                      disabled={changePassword.isPending}
                      className={`flex-grow px-3 py-2 border rounded-md shadow-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500
                      ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white'}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(v => !v)}
                      className="p-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
                      aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                    >
                      {showConfirmPassword ? (
                        <EyeOffIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                      ) : (
                        <EyeIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                      )}
                    </button>
                  </div>
                
                 {errors.confirmPassword && watch('confirmPassword') && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                    <div className="mt-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-700 dark:text-gray-300">Password Indicator</span>
                  <span className={`font-semibold ${strength.textClass}`}>{strength.label}</span>
                  </div>
                <div className="h-4 w-full bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                  <div
                    className={`h-4 ${strength.widthClass}`}
                    style={{
                      backgroundImage: `repeating-linear-gradient(45deg, ${hexToRgba(strength.baseColor, 0.9)} 0, ${hexToRgba(strength.baseColor, 0.9)} 10px, ${hexToRgba(strength.baseColor, 0.7)} 10px, ${hexToRgba(strength.baseColor, 0.7)} 20px)`,
                      transition: 'width 200ms ease',
                      borderRadius: '9999px',
                    }}
                  />
                </div>
                </div>

                {/* General Zod error message (appears on submit if validation fails) */}
               

                </div>
                
            </div>
            
            {/* Requirements card with dynamic checks */}
            <div className="p-4 border rounded-lg bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Password must meet the following requirements:</h3>
              <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                {passwordRules.map((rule, idx) => {
                  const passed = hasInput && rule.test(passwordValue);
                  return (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-0.5">
                        {passed ? (
                          <svg width="16" height="16" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="10" cy="10" r="9" fill="#15803d" />
                            <path d="M6 10.5l2.5 2.5L14 8" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : (
                          <svg width="8" height="8" viewBox="0 0 8 8" className="fill-gray-400 dark:fill-gray-500 mt-1">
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

          <div className="pt-6 flex justify-end">
            <button
              type="submit"
              disabled={changePassword.isPending}
              className={`px-6 py-2 rounded-md font-semibold transition-all duration-200 shadow-md
                ${changePassword.isPending 
                  ? 'bg-blue-300 dark:bg-blue-600 text-white cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white transform active:scale-95'
                }`}
            >
              {changePassword.isPending ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Updating...
                </span>
              ) : 'Save'}
            </button>
          </div>
        </form>

        {submissionStatus === 'error' && submissionError && (
          <div className="mt-4 p-3 rounded-md bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800">
            {submissionError}
          </div>
        )}
        
        {submissionStatus === 'success' && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-2xl max-w-sm w-full text-center">
              <h3 className="text-xl font-semibold text-green-600 dark:text-green-400 mb-4">Success!</h3>
              <p className="text-gray-700 dark:text-gray-300">Your password has been changed successfully.</p>
              <button
                onClick={() => setSubmissionStatus('idle')}
                className="mt-4 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
