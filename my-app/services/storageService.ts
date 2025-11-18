import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthResponse, User } from './api/types';

const TOKEN_KEY = '@auth_token';
const USER_KEY = '@auth_user';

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

export const storageService = {
  async saveToken(token: string): Promise<void> {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  },

  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem(TOKEN_KEY);
  },

  async removeToken(): Promise<void> {
    await AsyncStorage.removeItem(TOKEN_KEY);
  },

  async saveUser(user: User | AuthResponse): Promise<void> {
    const userToSave: User = 'roles' in user && !('enabled' in user) 
      ? authResponseToUser(user as AuthResponse)
      : user as User;
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(userToSave));
  },

  async getUser(): Promise<User | null> {
    const userStr = await AsyncStorage.getItem(USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  async removeUser(): Promise<void> {
    await AsyncStorage.removeItem(USER_KEY);
  },

  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  },
};
