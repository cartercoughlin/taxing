import { User, ApiResponse } from '@/types';
import { apiPost, apiGet, storeTokens, clearStoredTokens } from './api';
import { useAuthStore } from '@/store/authStore';
import { API_ENDPOINTS } from '@/constants';

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

interface PasswordResetRequest {
  email: string;
}

interface PasswordResetConfirm {
  token: string;
  password: string;
}

export const authService = {
  /**
   * Register a new user
   */
  register: async (data: RegisterData): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiPost<AuthResponse>(API_ENDPOINTS.AUTH.REGISTER, data);

    if (response.success && response.data) {
      const { user, token, refreshToken } = response.data;
      await storeTokens(token, refreshToken);
      useAuthStore.getState().login(user, token, refreshToken);
    }

    return response;
  },

  /**
   * Login with email and password
   */
  login: async (credentials: LoginCredentials): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiPost<AuthResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials);

    if (response.success && response.data) {
      const { user, token, refreshToken } = response.data;
      await storeTokens(token, refreshToken);
      useAuthStore.getState().login(user, token, refreshToken);
    }

    return response;
  },

  /**
   * Logout the current user
   */
  logout: async (): Promise<void> => {
    try {
      await apiPost(API_ENDPOINTS.AUTH.LOGOUT);
    } catch (error) {
      // Continue with local logout even if API call fails
      console.error('Logout API error:', error);
    } finally {
      await clearStoredTokens();
      useAuthStore.getState().logout();
    }
  },

  /**
   * Get current user profile
   */
  getCurrentUser: async (): Promise<ApiResponse<User>> => {
    const response = await apiGet<User>(API_ENDPOINTS.USER.PROFILE);

    if (response.success && response.data) {
      useAuthStore.getState().setUser(response.data);
    }

    return response;
  },

  /**
   * Update user profile
   */
  updateProfile: async (updates: Partial<User>): Promise<ApiResponse<User>> => {
    const response = await apiPost<User>(API_ENDPOINTS.USER.UPDATE_PROFILE, updates);

    if (response.success && response.data) {
      useAuthStore.getState().updateUser(response.data);
    }

    return response;
  },

  /**
   * Request password reset
   */
  requestPasswordReset: async (data: PasswordResetRequest): Promise<ApiResponse<{ message: string }>> => {
    return apiPost(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, data);
  },

  /**
   * Confirm password reset with token
   */
  confirmPasswordReset: async (data: PasswordResetConfirm): Promise<ApiResponse<{ message: string }>> => {
    return apiPost(API_ENDPOINTS.AUTH.RESET_PASSWORD, data);
  },

  /**
   * Change password (while logged in)
   */
  changePassword: async (
    currentPassword: string,
    newPassword: string
  ): Promise<ApiResponse<{ message: string }>> => {
    return apiPost(API_ENDPOINTS.USER.CHANGE_PASSWORD, {
      currentPassword,
      newPassword,
    });
  },

  /**
   * Verify email with token
   */
  verifyEmail: async (token: string): Promise<ApiResponse<{ message: string }>> => {
    return apiPost(API_ENDPOINTS.AUTH.VERIFY_EMAIL, { token });
  },

  /**
   * Delete user account
   */
  deleteAccount: async (password: string): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiPost<{ message: string }>(API_ENDPOINTS.USER.DELETE_ACCOUNT, { password });

    if (response.success) {
      await clearStoredTokens();
      useAuthStore.getState().logout();
    }

    return response;
  },
};

export default authService;
