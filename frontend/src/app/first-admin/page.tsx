'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import PasswordInput from '@/components/PasswordInput';
import { checkAdminExists, createFirstAdmin } from '@/lib/api';
import { validateRegistrationFields } from '@/lib/authValidation';

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100';

export default function FirstAdminSetupPage() {
  const router = useRouter();
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [adminExists, setAdminExists] = useState(false);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    checkAdminExists()
      .then((res) => {
        setAdminExists(res.adminExists);
      })
      .catch(() => {
        setError('Unable to check Admin setup status from the backend.');
      })
      .finally(() => {
        setCheckingStatus(false);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const validationError = validateRegistrationFields({
      username,
      email,
      password,
    });

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const response = await createFirstAdmin({ username, email, password });
      setSuccess(`${response.message} Redirecting to login...`);
      setTimeout(() => {
        router.push('/login');
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to create Admin account.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-blue-100 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700 text-lg font-bold text-white">
            LM
          </div>
          <h1 className="text-2xl font-bold text-blue-900">
            First Admin Setup
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create the initial Administrator account
          </p>
        </div>

        {checkingStatus ? (
          <div className="flex items-center justify-center gap-3 py-8 text-sm text-slate-600">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
            <span>Checking setup status...</span>
          </div>
        ) : adminExists ? (
          <div className="space-y-4 text-center">
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              An Admin account already exists. Public Admin setup is now locked
              for security.
            </div>
            <Link
              href="/login"
              className="inline-block w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Go to Login
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
              >
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="first-admin-username"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Username <span className="text-red-500">*</span>
                </label>
                <input
                  id="first-admin-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. library_admin"
                  required
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="first-admin-email"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  id="first-admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. admin@library.com"
                  required
                  className={INPUT_CLASS}
                />
              </div>

              <PasswordInput
                id="first-admin-password"
                label="Password"
                value={password}
                placeholder="Min 6 chars with letters & numbers"
                onChange={setPassword}
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? 'Creating Admin...' : 'Create First Admin'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-semibold text-blue-600 hover:underline"
              >
                Login here
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
