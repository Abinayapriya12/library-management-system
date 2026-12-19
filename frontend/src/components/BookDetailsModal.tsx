'use client';

import { Book } from '@/types/book';

interface BookDetailsModalProps {
  book: Book | null;
  loading: boolean;
  onClose: () => void;
}

export default function BookDetailsModal({
  book,
  loading,
  onClose,
}: BookDetailsModalProps) {
  if (!loading && !book) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-details-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-blue-100 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <h3
            id="book-details-title"
            className="text-lg font-bold text-blue-900"
          >
            Book Details
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-10 text-sm text-slate-600">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
            <span>Loading book details...</span>
          </div>
        ) : (
          book && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="font-medium text-slate-500">Title</span>
                <span className="font-semibold text-slate-900">{book.title}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="font-medium text-slate-500">Author</span>
                <span className="text-slate-800">{book.author}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="font-medium text-slate-500">ISBN</span>
                <span className="font-mono text-slate-800">
                  {book.isbn || '-'}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="font-medium text-slate-500">Category</span>
                <span className="text-slate-800">{book.category || '-'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="font-medium text-slate-500">
                  Published Year
                </span>
                <span className="text-slate-800">
                  {book.published_year ?? '-'}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="font-medium text-slate-500">
                  Total Quantity
                </span>
                <span className="text-slate-800">{book.quantity}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="font-medium text-slate-500">
                  Available Copies
                </span>
                <span className="font-semibold text-slate-900">
                  {book.available_copies}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="font-medium text-slate-500">Status</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    book.available_copies > 0
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {book.available_copies > 0 ? 'Available' : 'Unavailable'}
                </span>
              </div>

              <div className="pt-4 text-right">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Done
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
