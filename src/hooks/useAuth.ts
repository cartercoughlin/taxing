import { useCallback, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';
import { User } from '@/types';

interface UseAuthResult {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<boolean>;
  requestPasswordReset: (email: string) => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  clearError: () => void;
}

export const useAuth = (): UseAuthResult => {
  const { user, isAuthenticated, isLoading: storeLoading } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.login({ email, password });
      if (!response.success) {
        setError(response.error?.message || 'Login failed');
        return false;
      }
      return true;
    } catch (err) {
      setError('An unexpected error occurred');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(
    async (
      email: string,
      password: string,
      firstName: string,
      lastName: string
    ): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await authService.register({
          email,
          password,
          firstName,
          lastName,
        });
        if (!response.success) {
          setError(response.error?.message || 'Registration failed');
          return false;
        }
        return true;
      } catch (err) {
        setError('An unexpected error occurred');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      await authService.logout();
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (updates: Partial<User>): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.updateProfile(updates);
      if (!response.success) {
        setError(response.error?.message || 'Update failed');
        return false;
      }
      return true;
    } catch (err) {
      setError('An unexpected error occurred');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.requestPasswordReset({ email });
      if (!response.success) {
        setError(response.error?.message || 'Request failed');
        return false;
      }
      return true;
    } catch (err) {
      setError('An unexpected error occurred');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await authService.changePassword(currentPassword, newPassword);
        if (!response.success) {
          setError(response.error?.message || 'Password change failed');
          return false;
        }
        return true;
      } catch (err) {
        setError('An unexpected error occurred');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    user,
    isAuthenticated,
    isLoading: isLoading || storeLoading,
    error,
    login,
    register,
    logout,
    updateProfile,
    requestPasswordReset,
    changePassword,
    clearError,
  };
};

export default useAuth;
