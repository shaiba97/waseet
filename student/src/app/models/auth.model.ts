export interface User {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  role: string;
  agreedToTerms?: boolean;
  createdAt: string;
}

export interface SignUpDto {
  email: string;
  password: string;
  fullName?: string;
  agreedToTerms?: boolean;
}

export interface SignInDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}
