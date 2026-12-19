'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import PasswordInput from '@/components/PasswordInput';
import { checkAdminExists, fetchCurrentUser, loginUser } from '@/lib/api';
import { clearSession, getToken, saveSession } from '@/lib/auth';
import { validateEmail } from '@/lib/authValidation';

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isResetSuccess = searchParams.get('reset') === 'success';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showFirstAdminLink, setShowFirstAdminLink] = useState(false);

  useEffect(() => {
    checkAdminExists()
      .then((res) => setShowFirstAdminLink(!res.adminExists))
      .catch(() => setShowFirstAdminLink(false));

    if (isResetSuccess) {
      clearSession();
      return;
    }

    const token = getToken();
    if (!token) return;

    fetchCurrentUser()
      .then(({ user }) => {
        router.replace(user.role === 'Admin' ? '/admin' : '/student');
      })
      .catch(() => {
        clearSession();
      });
  }, [router, isResetSuccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await loginUser({ email, password });
      saveSession(response.token, response.user);
      router.replace(response.user.role === 'Admin' ? '/admin' : '/student');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-xl border border-blue-100 bg-white p-8 shadow-sm">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700 text-lg font-bold text-white">
          LM
        </div>
        <h1 className="text-2xl font-bold text-blue-900">Library Login</h1>
        <p className="mt-1 text-sm text-slate-600">
          Sign in as a Student or Admin
        </p>
      </div>

      {isResetSuccess && !error && (
        <div
          role="status"
          className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          Password updated. Please log in with your new password.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="login-email"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Email <span className="text-red-500">*</span>
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. john@example.com"
            required
            className={INPUT_CLASS}
          />
        </div>

        <PasswordInput
          id="login-password"
          label="Password"
          value={password}
          placeholder="Enter your password"
          onChange={setPassword}
          labelRight={
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Forgot password?
            </Link>
          }
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {submitting ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        New to the library?{' '}
        <Link
          href="/register"
          className="font-semibold text-blue-600 hover:underline"
        >
          Register here
        </Link>
      </p>

      {showFirstAdminLink && (
        <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-center text-xs text-blue-800">
          No Admin account created yet.{' '}
          <Link
            href="/first-admin"
            className="font-semibold text-blue-700 underline"
          >
            Create First Admin
          </Link>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Suspense
        fallback={<div className="text-sm text-slate-600">Loading login...</div>}
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
