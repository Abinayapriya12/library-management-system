import { clearSession, getToken } from '@/lib/auth';
import {
  AuthResponse,
  AuthUser,
  LoginFormData,
  RegisterFormData,
} from '@/types/auth';
import { Book, BookFormData } from '@/types/book';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const BOOKS_ENDPOINT = `${API_BASE_URL}/api/books`;
const AUTH_ENDPOINT = `${API_BASE_URL}/api/auth`;

function getAuthHeaders(includeJson = false): HeadersInit {
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

function buildPayload(formData: BookFormData) {
  return {
    title: formData.title.trim(),
    author: formData.author.trim(),
    isbn: formData.isbn.trim() || null,
    category: formData.category.trim() || null,
    published_year: formData.published_year.trim()
      ? Number(formData.published_year)
      : null,
    quantity: Number(formData.quantity),
    available_copies: Number(formData.available_copies),
  };
}

async function handleResponse<T>(
  response: Response,
  clearAuthOn401 = true
): Promise<T> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && clearAuthOn401) {
      clearSession();
    }
    const errorMessage =
      (data && typeof data.message === 'string' && data.message) ||
      `Request failed with status ${response.status}`;
    throw new Error(errorMessage);
  }
  return data as T;
}

// --- Authentication APIs ---

export async function registerUser(
  formData: RegisterFormData
): Promise<{ message: string; user: AuthUser }> {
  const response = await fetch(`${AUTH_ENDPOINT}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: formData.username.trim(),
      email: formData.email.trim(),
      password: formData.password,
    }),
  });

  return handleResponse<{ message: string; user: AuthUser }>(response, false);
}

export async function checkAdminExists(): Promise<{ adminExists: boolean }> {
  const response = await fetch(`${AUTH_ENDPOINT}/admin-exists`, {
    cache: 'no-store',
  });
  return handleResponse<{ adminExists: boolean }>(response, false);
}

export async function createFirstAdmin(data: {
  username: string;
  email: string;
  password: string;
}): Promise<{ message: string; user: AuthUser }> {
  const response = await fetch(`${AUTH_ENDPOINT}/first-admin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: data.username.trim(),
      email: data.email.trim(),
      password: data.password,
    }),
  });

  return handleResponse<{ message: string; user: AuthUser }>(response, false);
}

export async function createAdminAccount(data: {
  username: string;
  email: string;
  password: string;
}): Promise<{ message: string; user: AuthUser }> {
  const response = await fetch(`${AUTH_ENDPOINT}/create-admin`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({
      username: data.username.trim(),
      email: data.email.trim(),
      password: data.password,
    }),
  });

  return handleResponse<{ message: string; user: AuthUser }>(response);
}

export async function loginUser(
  formData: LoginFormData
): Promise<AuthResponse> {
  const response = await fetch(`${AUTH_ENDPOINT}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: formData.email.trim(),
      password: formData.password,
    }),
  });

  return handleResponse<AuthResponse>(response, false);
}

export async function requestPasswordReset(
  email: string
): Promise<{ message: string }> {
  const response = await fetch(`${AUTH_ENDPOINT}/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim() }),
  });

  return handleResponse<{ message: string }>(response, false);
}

export async function resetPassword(data: {
  token: string;
  newPassword: string;
}): Promise<{ message: string }> {
  const response = await fetch(`${AUTH_ENDPOINT}/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: data.token,
      newPassword: data.newPassword,
    }),
  });

  const result = await handleResponse<{ message: string }>(response, false);
  clearSession();
  return result;
}

export async function fetchCurrentUser(): Promise<{ user: AuthUser }> {
  const response = await fetch(`${AUTH_ENDPOINT}/me`, {
    headers: getAuthHeaders(),
    cache: 'no-store',
  });

  return handleResponse<{ user: AuthUser }>(response);
}

// --- Book CRUD APIs (Protected with JWT) ---

export async function fetchBooks(searchQuery = ''): Promise<Book[]> {
  const url = searchQuery.trim()
    ? `${BOOKS_ENDPOINT}?search=${encodeURIComponent(searchQuery.trim())}`
    : BOOKS_ENDPOINT;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
    cache: 'no-store',
  });
  return handleResponse<Book[]>(response);
}

export async function fetchBookById(id: number): Promise<Book> {
  const response = await fetch(`${BOOKS_ENDPOINT}/${id}`, {
    headers: getAuthHeaders(),
    cache: 'no-store',
  });
  return handleResponse<Book>(response);
}

export async function createBook(formData: BookFormData): Promise<Book> {
  const response = await fetch(BOOKS_ENDPOINT, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(buildPayload(formData)),
  });
  return handleResponse<Book>(response);
}

export async function updateBook(
  id: number,
  formData: BookFormData
): Promise<Book> {
  const response = await fetch(`${BOOKS_ENDPOINT}/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(buildPayload(formData)),
  });
  return handleResponse<Book>(response);
}

export async function deleteBook(id: number): Promise<{ message: string }> {
  const response = await fetch(`${BOOKS_ENDPOINT}/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return handleResponse<{ message: string }>(response);
}
