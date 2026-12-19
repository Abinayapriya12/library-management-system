'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import BookDetailsModal from '@/components/BookDetailsModal';
import BookTable from '@/components/BookTable';
import Sidebar, { NavSection } from '@/components/Sidebar';
import StatsCards from '@/components/StatsCards';
import { fetchBookById, fetchBooks, fetchCurrentUser } from '@/lib/api';
import { clearSession, getToken } from '@/lib/auth';
import { AuthUser } from '@/types/auth';
import { Book } from '@/types/book';

export default function StudentDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [books, setBooks] = useState<Book[]>([]);
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/login');
      return;
    }

    fetchCurrentUser()
      .then(({ user: currentUser }) => {
        if (currentUser.role === 'Admin') {
          router.replace('/admin');
          return;
        }
        setUser(currentUser);
      })
      .catch(() => {
        clearSession();
        router.replace('/login');
      })
      .finally(() => {
        setAuthChecking(false);
      });
  }, [router]);

  const loadBooks = useCallback(async (query: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBooks(query);
      setBooks(data);
      if (!query.trim()) {
        setAllBooks(data);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load books.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => {
      loadBooks(searchQuery);
    }, 250);

    return () => clearTimeout(timer);
  }, [user, searchQuery, loadBooks]);

  const handleViewBook = async (book: Book) => {
    setLoadingDetails(true);
    setError(null);
    try {
      const freshBook = await fetchBookById(book.id);
      setSelectedBook(freshBook);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load book details.'
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    router.replace('/login');
  };

  if (authChecking || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          <span>Verifying student session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        username={user.username}
        role={user.role}
        onLogout={handleLogout}
      />

      <main className="flex-1 p-5 md:p-8">
        <header className="mb-6 flex flex-col gap-3 rounded-xl border border-blue-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-blue-900">
              Student Dashboard
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Welcome, <span className="font-semibold">{user.username}</span>.
              Browse and search library books below.
            </p>
          </div>
          <span className="self-start rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 sm:self-auto">
            Student Access (Read Only)
          </span>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="ml-4 text-xs font-semibold hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="space-y-6">
          {activeSection === 'dashboard' && (
            <StatsCards books={allBooks} loading={loading} />
          )}

          <BookTable
            books={books}
            loading={loading}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onClearSearch={() => setSearchQuery('')}
            isAdmin={false}
            onViewClick={handleViewBook}
          />
        </div>
      </main>

      <BookDetailsModal
        book={selectedBook}
        loading={loadingDetails}
        onClose={() => setSelectedBook(null)}
      />
    </div>
  );
}
