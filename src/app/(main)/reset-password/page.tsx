'use client';
import React, { useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useChangePassword } from '@/hooks/use-login';


const PasswordSchema = z.object({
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
      newPassword: '',
      confirmPassword: '',
    }
  });

  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false); // State for controlling the tooltip visibility
  const [showNewPassword, setShowNewPassword] = useState(false); // State for toggling New Password visibility
  const [showConfirmPassword, setShowConfirmPassword] = useState(false); // State for toggling Confirm Password visibility

  const changePassword = useChangePassword();


  const passwordValue = watch("newPassword") || ""; // Watch the newPassword field for dynamic checks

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
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword,
      });
      setSubmissionStatus('success');
      // Clear inputs after successful submission
      reset({ newPassword: '', confirmPassword: '' });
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
          
          {/* New Password Field */}
          <div className="grid grid-cols-1 sm:grid-cols-3 items-start gap-4">
            <label 
              htmlFor="newPassword" 
              className="pt-2 text-sm font-medium text-gray-700 dark:text-gray-300 sm:col-span-1"
            >
              New Password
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
              
              {/* Dynamic Validation Feedback List */}
              <div className="mt-4 space-y-1">
                {passwordRules.map((rule, idx) => {
                  const passed = rule.test(passwordValue);
                  return (
                    <div
                      key={idx}
                      className={`flex items-center gap-2 text-sm transition-colors duration-100 
                        ${passed ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
                    >
                      <span className="w-4 h-4 flex items-center justify-center">
                        {passed ? (
                          // Checkmark icon for passed rule
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 13.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          // Circle/Bullet icon for failed rule
                          <svg viewBox="0 0 8 8" className="h-2 w-2 fill-current">
                              <circle cx="4" cy="4" r="4" />
                          </svg>
                        )}
                      </span>
                      <span>{rule.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* General Zod error message (appears on submit if validation fails) */}
              {errors.newPassword && (
                <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400">
                  {/* Display the top-level error message from Zod */}
                  {errors.newPassword.message}
                </p>
              )}
            </div>
          </div>

          {/* Confirm Password Field */}
          <div className="grid grid-cols-1 sm:grid-cols-3 items-start gap-4">
            <label 
              htmlFor="confirmPassword" 
              className="pt-2 text-sm font-medium text-gray-700 dark:text-gray-300 sm:col-span-1"
            >
              Confirm Password
            </label>
            <div className="sm:col-span-2">
              <div className="flex items-center space-x-2"> {/* Added flex container */}
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"} // Dynamic type
                  {...register("confirmPassword")}
                  disabled={changePassword.isPending}
                  className={`flex-grow px-3 py-2 border rounded-md shadow-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500
                    ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white'}`}
                />
                {/* Toggle Button */}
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

              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.confirmPassword.message}
                </p>
              )}
              
              <div className="text-right mt-2 relative inline-block">
                <a
                  href="#"
                  className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                  onMouseEnter={() => setIsTooltipVisible(true)}
                  onMouseLeave={() => setIsTooltipVisible(false)}
                  onClick={(e) => e.preventDefault()} // Prevent link from navigating
                  aria-describedby="password-policy-tooltip"
                >
                  Password Policy
                </a>

                {isTooltipVisible && (
                  <div 
                    id="password-policy-tooltip"
                    role="tooltip"
                    className="absolute z-10 bottom-full right-0 mb-3 w-max max-w-xs p-3 text-sm text-gray-800 bg-white dark:bg-gray-700 dark:text-gray-100 border border-gray-200 dark:border-gray-600 rounded-lg shadow-xl transition-opacity duration-300"
                  >
                    <h4 className="font-bold mb-1 border-b border-gray-100 dark:border-gray-600 pb-1 text-left">Policy Requirements:</h4>
                    <ul className="list-disc list-inside space-y-0.5 text-left pl-3">
                      {passwordPolicy.map((rule, index) => (
                        <li key={index}>{rule}</li>
                      ))}
                    </ul>
                    <div className="absolute right-3 top-full w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-white dark:border-t-gray-700 shadow-xl"></div>
                  </div>
                )}
              </div>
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
              ) : 'OK'}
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
