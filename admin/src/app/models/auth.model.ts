export interface SignUpDto {
  email: string;
  password: string;
  metadata?: Record<string, unknown>;
}

export interface SignInDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    role: string;
  };
  access_token: string;
}
