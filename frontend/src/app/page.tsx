'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { fetchCurrentUser } from '@/lib/api';
import { clearSession, getToken } from '@/lib/auth';

export default function HomeRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/login');
      return;
    }

    fetchCurrentUser()
      .then(({ user }) => {
        router.replace(user.role === 'Admin' ? '/admin' : '/student');
      })
      .catch(() => {
        clearSession();
        router.replace('/login');
      });
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex items-center gap-3 text-sm text-slate-600">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        <span>Loading Library Management System...</span>
      </div>
    </div>
  );
}
