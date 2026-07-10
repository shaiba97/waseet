export interface User {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  role?: string;
  createdAt: string;
}

export interface CreateUserDto {
  email: string;
  password: string;
  fullName?: string;
  role?: string;
}

export interface UpdateUserDto {
  email?: string;
  fullName?: string;
  role?: string;
}

export interface UpdateProfileDto {
  email?: string;
  fullName?: string;
  avatarUrl?: string;
}
