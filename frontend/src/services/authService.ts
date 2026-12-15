import { apiRequest } from './api';
import type { LoginPayload, RegisterPayload, TokenResponse, User } from '../types/auth';

export const authService = {
  registerCitizen(payload: RegisterPayload): Promise<TokenResponse> {
    return apiRequest<TokenResponse>('/auth/register', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  login(payload: LoginPayload): Promise<TokenResponse> {
    return apiRequest<TokenResponse>('/auth/login', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  adminLogin(payload: LoginPayload): Promise<TokenResponse> {
    return apiRequest<TokenResponse>('/auth/admin/login', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  getMe(): Promise<User> {
    return apiRequest<User>('/auth/me');
  },

  updateProfile(payload: { full_name: string; phone?: string | null }): Promise<User> {
    return apiRequest<User>('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  changePassword(payload: {
    current_password: string;
    new_password: string;
    confirm_password: string;
  }): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  forgotPassword(email: string): Promise<{ message: string; dev_reset_token?: string }> {
    return apiRequest<{ message: string; dev_reset_token?: string }>('/auth/forgot-password', {
      method: 'POST',
      auth: false,
      body: JSON.stringify({ email }),
    });
  },

  resetPassword(payload: {
    token: string;
    new_password: string;
    confirm_password: string;
  }): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },
};
