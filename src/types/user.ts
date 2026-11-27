export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  termsAcceptedAt?: string;
  termsVersion?: string;
  createdAt: string;
}

export type AuthUser = User;

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  termsAcceptedAt?: string;
  termsVersion?: string;
}

export interface UpdateProfileInput {
  name: string;
  email: string;
  avatarUrl?: string;
}
