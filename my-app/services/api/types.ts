export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  address: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  email: string;
  name: string;
  roles: string[];
}

export interface User {
  id: number;
  email: string;
  name: string;
  address?: string;
  enabled: boolean;
  roles: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: number;
  userId: number;
  date: string;
  time: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

export interface AppointmentWithUser extends Appointment {
  userName: string;
  userEmail: string;
  userAddress: string;
}

export interface CreateAppointmentRequest {
  userId: number;
  date: string;
  time: string;
}

export interface ApiError {
  timestamp?: string;
  status: number;
  error?: string;
  message: string;
  path?: string;
  errors?: Record<string, string>;
}
