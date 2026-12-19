'use client';

import { Book } from '@/types/book';

interface BookTableProps {
  books: Book[];
  loading: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  isAdmin?: boolean;
  onViewClick?: (book: Book) => void;
  onEditClick?: (book: Book) => void;
  onDeleteClick?: (book: Book) => void;
  onAddClick?: () => void;
}

export default function BookTable({
  books,
  loading,
  searchQuery,
  onSearchChange,
  onClearSearch,
  isAdmin = true,
  onViewClick,
  onEditClick,
  onDeleteClick,
  onAddClick,
}: BookTableProps) {
  const hasSearch = searchQuery.trim() !== '';

  return (
    <section className="rounded-xl border border-blue-100 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-blue-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-blue-900">Books Inventory</h3>
          <p className="text-xs text-slate-500">
            Showing {books.length} {books.length === 1 ? 'book' : 'books'}
            {hasSearch ? ` matching "${searchQuery.trim()}"` : ''}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by title or author..."
              aria-label="Search books by title or author"
              className="w-full rounded-lg border border-slate-300 py-2 pl-3 pr-16 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 sm:w-64"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={onClearSearch}
                className="absolute right-2 rounded px-2 py-0.5 text-xs font-medium text-blue-600 hover:bg-blue-50"
              >
                Clear
              </button>
            )}
          </div>

          {isAdmin && onAddClick && (
            <button
              type="button"
              onClick={onAddClick}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              + Add New Book
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-14 text-sm text-slate-600">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          <span>Loading books from database...</span>
        </div>
      ) : books.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-700">
            {hasSearch
              ? 'No matching books found.'
              : 'No books available in the library yet.'}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {hasSearch
              ? 'Try searching with a different title or author name, or clear your search.'
              : isAdmin
              ? 'Click "+ Add New Book" to add your first book to PostgreSQL.'
              : 'Please check back later when the administrator adds books.'}
          </p>
          {hasSearch ? (
            <button
              type="button"
              onClick={onClearSearch}
              className="mt-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
            >
              Reset Search
            </button>
          ) : (
            isAdmin &&
            onAddClick && (
              <button
                type="button"
                onClick={onAddClick}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                + Add Your First Book
              </button>
            )
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-blue-100 bg-blue-50/70 text-xs font-semibold uppercase tracking-wider text-blue-900">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">ISBN</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Year</th>
                <th className="px-4 py-3 text-center">Qty</th>
                <th className="px-4 py-3 text-center">Available</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {books.map((book) => {
                const isAvailable = book.available_copies > 0;
                return (
                  <tr key={book.id} className="hover:bg-blue-50/40">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      #{book.id}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {book.title}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{book.author}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {book.isbn || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {book.category || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {book.published_year ?? '-'}
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-slate-800">
                      {book.quantity}
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-slate-800">
                      {book.available_copies}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isAvailable
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {onViewClick && (
                          <button
                            type="button"
                            onClick={() => onViewClick(book)}
                            className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            View
                          </button>
                        )}
                        {isAdmin && onEditClick && (
                          <button
                            type="button"
                            onClick={() => onEditClick(book)}
                            className="rounded-md border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            Edit
                          </button>
                        )}
                        {isAdmin && onDeleteClick && (
                          <button
                            type="button"
                            onClick={() => onDeleteClick(book)}
                            className="rounded-md border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
