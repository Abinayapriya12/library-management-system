'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import BookDetailsModal from '@/components/BookDetailsModal';
import BookForm from '@/components/BookForm';
import BookTable from '@/components/BookTable';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import PasswordInput from '@/components/PasswordInput';
import Sidebar, { NavSection } from '@/components/Sidebar';
import StatsCards from '@/components/StatsCards';
import {
  createAdminAccount,
  createBook,
  deleteBook,
  fetchBookById,
  fetchBooks,
  fetchCurrentUser,
  updateBook} from '@/lib/api';
import { clearSession, getToken } from '@/lib/auth';
import { validateRegistrationFields } from '@/lib/authValidation';
import { AuthUser } from '@/types/auth';
import { Book, BookFormData } from '@/types/book';

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Admin Dashboard',
    subtitle: 'Overview of your library inventory and full CRUD management.',
  },
  books: {
    title: 'Manage Books',
    subtitle: 'Search, view, edit, and delete books stored in PostgreSQL.',
  },
  add: {
    title: 'Add New Book',
    subtitle: 'Fill in the details below to add a new book to PostgreSQL.',
  },
  'create-admin': {
    title: 'Create Admin Account',
    subtitle: 'Authorize and create a new Administrator account.',
  },
};

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [books, setBooks] = useState<Book[]>([]);
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [viewingBook, setViewingBook] = useState<Book | null>(null);
  const [loadingView, setLoadingView] = useState(false);

  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [deletingBook, setDeletingBook] = useState<Book | null>(null);

  const [adminUsername, setAdminUsername] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const [alert, setAlert] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/login');
      return;
    }

    fetchCurrentUser()
      .then(({ user: currentUser }) => {
        if (currentUser.role !== 'Admin') {
          router.replace('/student');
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

  const loadBooks = useCallback(async (query: string, refreshAll = false) => {
    setLoading(true);
    try {
      const data = await fetchBooks(query);
      setBooks(data);

      if (!query.trim()) {
        setAllBooks(data);
      } else if (refreshAll) {
        const fullList = await fetchBooks('');
        setAllBooks(fullList);
      }
    } catch (err) {
      setAlert({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Failed to load books from backend.',
      });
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

  const handleCreateBook = async (formData: BookFormData) => {
    const created = await createBook(formData);
    await loadBooks(searchQuery, true);
    setActiveSection('dashboard');
    setAlert({
      type: 'success',
      text: `Book "${created.title}" added successfully.`,
    });
  };

  const handleOpenView = async (book: Book) => {
    setLoadingView(true);
    setAlert(null);
    try {
      const freshBook = await fetchBookById(book.id);
      setViewingBook(freshBook);
    } catch (err) {
      setAlert({
        type: 'error',
        text:
          err instanceof Error ? err.message : 'Failed to load book details.',
      });
    } finally {
      setLoadingView(false);
    }
  };

  const handleOpenEdit = async (book: Book) => {
    setLoadingEdit(true);
    setAlert(null);
    try {
      const freshBook = await fetchBookById(book.id);
      setEditingBook(freshBook);
    } catch (err) {
      setAlert({
        type: 'error',
        text:
          err instanceof Error ? err.message : 'Failed to load book details.',
      });
    } finally {
      setLoadingEdit(false);
    }
  };

  const handleUpdateBook = async (formData: BookFormData) => {
    if (!editingBook) return;
    const updated = await updateBook(editingBook.id, formData);
    setEditingBook(null);
    await loadBooks(searchQuery, true);
    setAlert({
      type: 'success',
      text: `Book "${updated.title}" updated successfully.`,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deletingBook) return;
    const target = deletingBook;
    setDeletingBook(null);

    try {
      await deleteBook(target.id);
      await loadBooks(searchQuery, true);
      setAlert({
        type: 'success',
        text: `Book "${target.title}" deleted successfully.`,
      });
    } catch (err) {
      setAlert({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete book.',
      });
    }
  };

  const handleCreateAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);

    const validationError = validateRegistrationFields({
      username: adminUsername,
      email: adminEmail,
      password: adminPassword,
    });

    if (validationError) {
      setAlert({ type: 'error', text: validationError });
      return;
    }

    setCreatingAdmin(true);
    try {
      const res = await createAdminAccount({
        username: adminUsername,
        email: adminEmail,
        password: adminPassword,
      });
      setAdminUsername('');
      setAdminEmail('');
      setAdminPassword('');
      setAlert({
        type: 'success',
        text: `Admin "${res.user.username}" (${res.user.email}) created successfully.`,
      });
    } catch (err) {
      setAlert({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to create admin.',
      });
    } finally {
      setCreatingAdmin(false);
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
          <span>Verifying admin session...</span>
        </div>
      </div>
    );
  }

  const { title: pageTitle, subtitle: pageSubtitle } =
    SECTION_META[activeSection];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(section) => {
          setActiveSection(section);
          setAlert(null);
        }}
        username={user.username}
        role={user.role}
        onLogout={handleLogout}
      />

      <main className="flex-1 p-5 md:p-8">
        <header className="mb-6 flex flex-col gap-3 rounded-xl border border-blue-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-blue-900">{pageTitle}</h2>
            <p className="mt-1 text-sm text-slate-600">{pageSubtitle}</p>
          </div>
          <span className="self-start rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800 sm:self-auto">
            Admin: {user.username}
          </span>
        </header>

        {alert && (
          <div
            role={alert.type === 'error' ? 'alert' : 'status'}
            className={`mb-6 flex items-center justify-between rounded-lg border px-4 py-3 text-sm ${
              alert.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            <span>{alert.text}</span>
            <button
              type="button"
              onClick={() => setAlert(null)}
              className="ml-4 text-xs font-semibold hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeSection === 'add' ? (
          <section className="mx-auto max-w-3xl rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-bold text-blue-900">
              Book Details
            </h3>
            <BookForm
              submitLabel="Add Book"
              onSubmit={handleCreateBook}
              onCancel={() => setActiveSection('dashboard')}
            />
          </section>
        ) : activeSection === 'create-admin' ? (
          <section className="mx-auto max-w-xl rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-bold text-blue-900">
              New Administrator Details
            </h3>
            <form
              onSubmit={handleCreateAdminSubmit}
              className="space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="admin-username"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Username <span className="text-red-500">*</span>
                </label>
                <input
                  id="admin-username"
                  type="text"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="e.g. librarian_admin"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  id="admin-email"
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="e.g. admin2@library.com"
                  className={INPUT_CLASS}
                />
              </div>

              <PasswordInput
                id="admin-password"
                label="Password"
                value={adminPassword}
                placeholder="Min 6 chars with letters & numbers"
                onChange={setAdminPassword}
              />

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveSection('dashboard')}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingAdmin}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {creatingAdmin ? 'Creating...' : 'Create Admin'}
                </button>
              </div>
            </form>
          </section>
        ) : (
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
              isAdmin={true}
              onViewClick={handleOpenView}
              onEditClick={handleOpenEdit}
              onDeleteClick={setDeletingBook}
              onAddClick={() => setActiveSection('add')}
            />
          </div>
        )}
      </main>

      <BookDetailsModal
        book={viewingBook}
        loading={loadingView}
        onClose={() => setViewingBook(null)}
      />

      {(loadingEdit || editingBook) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-blue-100 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3
                id="edit-modal-title"
                className="text-lg font-bold text-blue-900"
              >
                Edit Book
              </h3>
              <button
                type="button"
                onClick={() => setEditingBook(null)}
                disabled={loadingEdit}
                className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>

            {loadingEdit ? (
              <div className="flex items-center justify-center gap-3 py-10 text-sm text-slate-600">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                <span>Loading book details...</span>
              </div>
            ) : (
              editingBook && (
                <BookForm
                  key={editingBook.id}
                  initialBook={editingBook}
                  submitLabel="Save Changes"
                  onSubmit={handleUpdateBook}
                  onCancel={() => setEditingBook(null)}
                />
              )
            )}
          </div>
        </div>
      )}

      <DeleteConfirmModal
        book={deletingBook}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingBook(null)}
      />
    </div>
  );
}
