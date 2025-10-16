"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PasswordVerificationPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/password');
  }, [router]);
  return null;
}
