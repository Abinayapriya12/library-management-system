'use client';

import { useState } from 'react';
import { Book, BookFormData } from '@/types/book';

interface BookFormProps {
  initialBook?: Book | null;
  submitLabel: string;
  onSubmit: (formData: BookFormData) => Promise<void>;
  onCancel?: () => void;
}

const INPUT_CLASS ='w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100';

function getInitialFormData(book?: Book | null): BookFormData {
  if (!book) {
    return {
      title: '',
      author: '',
      isbn: '',
      category: '',
      published_year: '',
      quantity: '1',
      available_copies: '1',
    };
  }

  return {
    title: book.title,
    author: book.author,
    isbn: book.isbn ?? '',
    category: book.category ?? '',
    published_year: book.published_year !== null ? String(book.published_year) : '',
    quantity: String(book.quantity),
    available_copies: String(book.available_copies),
  };
}

function isNonNegativeInt(value: string): boolean {
  if (value.trim() === '') return false;
  const num = Number(value);
  return Number.isInteger(num) && num >= 0;
}

export default function BookForm({initialBook,submitLabel,onSubmit, onCancel,}: BookFormProps) {
  const [formData, setFormData] = useState<BookFormData>(() => getInitialFormData(initialBook));
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // user enter the data in the input field
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) {
      setValidationError(null);
    }
  };

  const validateForm = (): string | null => {
    if (!formData.title.trim()) {
      return 'Book Title is required.';
    }
    if (formData.title.trim().length > 150) {
      return 'Book Title must be 150 characters or fewer.';
    }
    if (!formData.author.trim()) {
      return 'Author Name is required.';
    }
    if (formData.author.trim().length > 100) {
      return 'Author Name must be 100 characters or fewer.';
    }
    if (formData.isbn.trim().length > 20) {
      return 'ISBN must be 20 characters or fewer.';
    }
    if (formData.category.trim().length > 50) {
      return 'Category must be 50 characters or fewer.';
    }

    if (formData.published_year.trim() !== '') {
      const year = Number(formData.published_year);
      const maxYear = new Date().getFullYear() + 1;
      if (!Number.isInteger(year) || year < 1000 || year > maxYear) {
        return `Published Year must be a valid 4-digit year (1000 - ${maxYear}).`;
      }
    }

    if (!isNonNegativeInt(formData.quantity)) {
      return 'Quantity must be a whole number (0 or greater).';
    }
    if (!isNonNegativeInt(formData.available_copies)) {
      return 'Available Copies must be a whole number (0 or greater).';
    }
    // quantity should't be greater than available_copies
    if (Number(formData.available_copies) > Number(formData.quantity)) {
      return 'Available Copies cannot be greater than total Quantity.';
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); //reload

    const error = validateForm();
    if (error) {
      setValidationError(error);
      return;
    }

    setSubmitting(true);
    setValidationError(null);

    try {
      await onSubmit(formData);
      if (!initialBook) {
        setFormData(getInitialFormData(null));
      }
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : 'Something went wrong.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {validationError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {validationError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="book-title"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Book Title <span className="text-red-500">*</span>
          </label>
          <input
            id="book-title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Clean Code"
            maxLength={150}
            required
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="book-author"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Author Name <span className="text-red-500">*</span>
          </label>
          <input
            id="book-author"
            name="author"
            type="text"
            value={formData.author}
            onChange={handleChange}
            placeholder="e.g. Robert C. Martin"
            maxLength={100}
            required
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="book-isbn"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            ISBN
          </label>
          <input
            id="book-isbn"
            name="isbn"
            type="text"
            value={formData.isbn}
            onChange={handleChange}
            placeholder="e.g. 9780132350884"
            maxLength={20}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="book-category"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <input
            id="book-category"
            name="category"
            type="text"
            value={formData.category}
            onChange={handleChange}
            placeholder="e.g. Programming"
            maxLength={50}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="book-year"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Published Year
          </label>
          <input
            id="book-year"
            name="published_year"
            type="number"
            value={formData.published_year}
            onChange={handleChange}
            placeholder="e.g. 2008"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="book-quantity"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Quantity <span className="text-red-500">*</span>
          </label>
          <input
            id="book-quantity"
            name="quantity"
            type="number"
            min={0}
            value={formData.quantity}
            onChange={handleChange}
            required
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor="book-available"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Available Copies <span className="text-red-500">*</span>
          </label>
          <input
            id="book-available"
            name="available_copies"
            type="number"
            min={0}
            value={formData.available_copies}
            onChange={handleChange}
            required
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
