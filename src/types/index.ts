export type UserRole = 'ADMIN' | 'READER';
export type UserStatus = 'ACTIVE' | 'LOCKED';
export type BorrowStatus = 'BORROWING' | 'RETURNED';
export type FineStatus = 'PAID' | 'UNPAID';

export interface UserResponse {
  id: number;
  full_name: string;
  email: string;
  phone_number: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  books?: BookResponse[] | null;
  fines?: FineResponse[] | null;
}

export interface AuthorResponse {
  id: number;
  name: string;
  year: number;
  description: string;
  books?: BookResponse[] | null;
}

export interface CategoryResponse {
  id: number;
  name: string;
  books?: BookResponse[] | null;
}

export interface BookResponse {
  id: number;
  title: string;
  description?: string;
  isbn: string;
  name?: string;
  publisher?: string;
  publish_year?: string;
  total_quantity: number;
  available_quantity: number;
  category_name?: string;
  author_name?: string;
  author_id: number;
  category_id: number;
  users?: UserResponse[] | null;
}

export interface BorrowResponse {
  id: number;
  book_id: number;
  user_id: number;
  borrow_date: string;
  return_date: string | null;
  due_date: string;
  status: BorrowStatus;
}

export interface FineResponse {
  id: number;
  user_id: number;
  borrow_id: number;
  status: FineStatus;
  fine_amount: number;
  days_late: number;
  paid_at: string | null;
}

export interface AuthorRequest {
  name: string;
  year: number;
  description: string;
}

export interface CategoryRequest {
  name: string;
}

export interface BookRequest {
  title: string;
  description: string;
  isbn: string;
  name: string;
  publisher: string;
  publish_year: string;
  total_quantity: number;
  available_quantity: number;
  author_id: number;
  category_id: number;
}

export interface UserRequest {
  full_name: string;
  email: string;
  phone_number: string;
  password_hash: string;
  role: UserRole;
  status: UserStatus;
}

export interface BorrowRequest {
  book_id: number;
  user_id: number;
  due_date: string;
}

export interface FineRequest {
  borrow_id: number;
}

export interface KeywordFilter {
  keyword: string;
  page: number;
  size: number;
}

export interface UserFilter extends KeywordFilter {
  role: UserRole;
  status: UserStatus;
}

export interface BorrowFilter {
  status: BorrowStatus;
  page: number;
  size: number;
}

export interface FineFilter {
  status: FineStatus;
  page: number;
  size: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phoneNumber: string;
}

export interface LoginResponse {
  token: string;
}
