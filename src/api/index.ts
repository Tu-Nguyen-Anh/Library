import { api } from './client';
import type {
  AuthorRequest,
  AuthorResponse,
  BookRequest,
  BookResponse,
  BorrowFilter,
  BorrowRequest,
  BorrowResponse,
  CategoryRequest,
  CategoryResponse,
  FineFilter,
  FineRequest,
  FineResponse,
  KeywordFilter,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserFilter,
  UserRequest,
  UserResponse,
} from '../types';

export const authApi = {
  login: (body: LoginRequest) => api.post<LoginResponse>('/auth/login', body).then((r) => r.data),
  register: (body: RegisterRequest) => api.post('/auth/register', body).then((r) => r.data),
};

export const usersApi = {
  filter: (body: UserFilter) => api.post<UserResponse[]>('/users/filter', body).then((r) => r.data),
  getById: (id: number) => api.get<UserResponse>(`/users/${id}`).then((r) => r.data),
  create: (body: UserRequest) => api.post<UserResponse>('/users', body).then((r) => r.data),
  update: (id: number, body: UserRequest) =>
    api.put<UserResponse>(`/users/${id}`, body).then((r) => r.data),
  delete: (id: number) => api.delete(`/users/${id}`).then((r) => r.data),
  softDelete: (id: number) => api.patch(`/users/${id}`).then((r) => r.data),
  books: (id: number) => api.get<BookResponse[]>(`/users/${id}/books`).then((r) => r.data),
  fines: (id: number) => api.get<FineResponse[]>(`/users/${id}/fines`).then((r) => r.data),
};

export const authorsApi = {
  filter: (body: KeywordFilter) =>
    api.post<AuthorResponse[]>('/authors/filter', body).then((r) => r.data),
  getById: (id: number) => api.get<AuthorResponse>(`/authors/${id}`).then((r) => r.data),
  create: (body: AuthorRequest) => api.post<AuthorResponse>('/authors', body).then((r) => r.data),
  update: (id: number, body: AuthorRequest) =>
    api.put<AuthorResponse>(`/authors/${id}`, body).then((r) => r.data),
  delete: (id: number) => api.delete(`/authors/${id}`).then((r) => r.data),
  softDelete: (id: number) => api.patch(`/authors/${id}`).then((r) => r.data),
  books: (id: number) => api.get<BookResponse[]>(`/authors/${id}/books`).then((r) => r.data),
};

export const categoriesApi = {
  filter: (body: KeywordFilter) =>
    api.post<CategoryResponse[]>('/categories/filter', body).then((r) => r.data),
  getById: (id: number) => api.get<CategoryResponse>(`/categories/${id}`).then((r) => r.data),
  create: (body: CategoryRequest) =>
    api.post<CategoryResponse>('/categories', body).then((r) => r.data),
  update: (id: number, body: CategoryRequest) =>
    api.put<CategoryResponse>(`/categories/${id}`, body).then((r) => r.data),
  delete: (id: number) => api.delete(`/categories/${id}`).then((r) => r.data),
  softDelete: (id: number) => api.patch(`/categories/${id}`).then((r) => r.data),
  books: (id: number) => api.get<BookResponse[]>(`/categories/${id}/books`).then((r) => r.data),
};

export const booksApi = {
  filter: (body: KeywordFilter) =>
    api.post<BookResponse[]>('/books/filter', body).then((r) => r.data),
  getById: (id: number) => api.get<BookResponse>(`/books/${id}`).then((r) => r.data),
  create: (body: BookRequest) => api.post<BookResponse>('/books', body).then((r) => r.data),
  update: (id: number, body: BookRequest) =>
    api.put<BookResponse>(`/books/${id}`, body).then((r) => r.data),
  delete: (id: number) => api.delete(`/books/${id}`).then((r) => r.data),
  softDelete: (id: number) => api.patch(`/books/${id}`).then((r) => r.data),
  users: (id: number) => api.get<UserResponse[]>(`/books/${id}/users`).then((r) => r.data),
  updateQuantity: (id: number, quantity: number) =>
    api.patch<BookResponse>(`/books/${id}/quantity?quantity=${quantity}`).then((r) => r.data),
};

export const borrowsApi = {
  filter: (body: BorrowFilter) =>
    api.post<BorrowResponse[]>('/borrows/filter', body).then((r) => r.data),
  getById: (id: number) => api.get<BorrowResponse>(`/borrows/${id}`).then((r) => r.data),
  create: (body: BorrowRequest) => api.post<BorrowResponse>('/borrows', body).then((r) => r.data),
  delete: (id: number) => api.delete(`/borrows/${id}`).then((r) => r.data),
  softDelete: (id: number) => api.patch(`/borrows/${id}`).then((r) => r.data),
  returnBook: (id: number) =>
    api.patch<BorrowResponse>(`/borrows/${id}/return`).then((r) => r.data),
};

export const finesApi = {
  filter: (body: FineFilter) => api.post<FineResponse[]>('/fines/filter', body).then((r) => r.data),
  getById: (id: number) => api.get<FineResponse>(`/fines/${id}`).then((r) => r.data),
  create: (body: FineRequest) => api.post<FineResponse>('/fines', body).then((r) => r.data),
  delete: (id: number) => api.delete(`/fines/${id}`).then((r) => r.data),
  softDelete: (id: number) => api.patch(`/fines/${id}`).then((r) => r.data),
  pay: (id: number) => api.patch<FineResponse>(`/fines/${id}/pay`).then((r) => r.data),
};
