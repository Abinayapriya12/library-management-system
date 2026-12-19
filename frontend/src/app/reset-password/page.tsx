'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import PasswordInput from '@/components/PasswordInput';
import { resetPassword } from '@/lib/api';
import { clearSession } from '@/lib/auth';
import { validatePassword } from '@/lib/authValidation';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!token) {
      setError('Invalid or missing reset token. Please request a new link.');
      return;
    }

    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await resetPassword({ token, newPassword });
      clearSession();
      setSuccess(response.message);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to reset password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturnToLogin = () => {
    clearSession();
    router.replace('/login?reset=success');
  };

  return (
    <div className="w-full max-w-md rounded-xl border border-blue-100 bg-white p-8 shadow-sm">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700 text-lg font-bold text-white">
          LM
        </div>
        <h1 className="text-2xl font-bold text-blue-900">Reset Password</h1>
        <p className="mt-1 text-sm text-slate-600">
          Choose a new password for your account
        </p>
      </div>

      {!token && !success && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          Missing reset token. Please request a new link from the{' '}
          <Link href="/forgot-password" className="font-semibold underline">
            Forgot Password
          </Link>{' '}
          page.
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

      {success ? (
        <div className="space-y-5 text-center">
          <div
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {success}
          </div>
          <button
            type="button"
            onClick={handleReturnToLogin}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Return to Login
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <PasswordInput
              id="new-password"
              label="New Password"
              value={newPassword}
              placeholder="Min 6 chars with letters & numbers"
              onChange={setNewPassword}
            />

            <PasswordInput
              id="confirm-password"
              label="Confirm Password"
              value={confirmPassword}
              placeholder="Re-enter your new password"
              onChange={setConfirmPassword}
            />

            <button
              type="submit"
              disabled={submitting || !token}
              className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? 'Updating Password...' : 'Reset Password'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            <Link
              href="/login"
              className="font-semibold text-blue-600 hover:underline"
            >
              Back to Login
            </Link>
          </p>
        </>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Suspense
        fallback={
          <div className="text-sm text-slate-600">Loading reset form...</div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
