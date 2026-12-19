'use client';

import { Book } from '@/types/book';

interface DeleteConfirmModalProps {
  book: Book | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteConfirmModal({book,onConfirm,onCancel}: DeleteConfirmModalProps) {
  if (!book) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-lg">
        <p className="text-sm text-slate-700">
          Are you sure you want to delete{' '}<span className="font-semibold text-slate-900">
            &ldquo;{book.title}&rdquo;
          </span>
          ?
        </p>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded bg-red-600 px-3 py-1 text-sm font-medium text-white hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
