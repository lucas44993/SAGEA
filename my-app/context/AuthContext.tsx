import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthResponse } from '@/services/api/types';
import { authApi } from '@/services/api/authApi';
import { storageService } from '@/services/storageService';
import { router } from 'expo-router';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, address: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: () => boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const authResponseToUser = (authResponse: AuthResponse, address?: string): User => {
  return {
    id: authResponse.id,
    email: authResponse.email,
    name: authResponse.name,
    address: address,
    enabled: true,
    roles: authResponse.roles,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const storedUser = await storageService.getUser();
      const token = await storageService.getToken();

      if (storedUser && token) {
        setUser(storedUser);
      }
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login({ email, password });
      await storageService.saveToken(response.token);
      
      const user = authResponseToUser(response);
      await storageService.saveUser(user);
      setUser(user);

      if (user.roles.includes('ADMIN')) {
        router.push('/admin');
      } else {
        router.push('/user-dashboard' as any);
      }
    } catch (error: any) {
      throw error;
    }
  };

  const register = async (name: string, email: string, address: string, password: string) => {
    try {
      const response = await authApi.register({ name, email, address, password });
      await storageService.saveToken(response.token);
      
      const user = authResponseToUser(response, address);
      await storageService.saveUser(user);
      setUser(user);

      if (user.roles.includes('ADMIN')) {
        router.push('/admin');
      } else {
        router.push('/user-dashboard' as any);
      }
    } catch (error: any) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
    } finally {
      await storageService.clearAll();
      setUser(null);
      router.push('/');
    }
  };

  const isAdmin = (): boolean => {
    return user?.roles?.includes('ADMIN') ?? false;
  };

  const refreshUser = async () => {
    try {
      const currentUserResponse = await authApi.getCurrentUser();
      const currentUser = authResponseToUser(currentUserResponse);
      await storageService.saveUser(currentUser);
      setUser(currentUser);
    } catch (error) {
      await logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        isAdmin,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
