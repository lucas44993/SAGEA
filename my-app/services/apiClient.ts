import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError, AxiosInstance } from 'axios';
import Constants from 'expo-constants';

const DEFAULT_API_URL = 'http://SAGEA.ddns.net:8080/api';

const getApiUrl = (): string => {
  try {
    const config = Constants?.expoConfig ?? Constants?.manifest;
    if (config && typeof config === 'object') {
      const extra = (config as any)?.extra;
      if (extra && typeof extra === 'object' && extra.apiUrl) {
        return extra.apiUrl;
      }
    }
  } catch (error) {
  }
  
  return DEFAULT_API_URL;
};

let apiClientInstance: AxiosInstance | null = null;

const createApiClient = (): AxiosInstance => {
  if (apiClientInstance) {
    return apiClientInstance;
  }

  const API_BASE_URL = getApiUrl();

  apiClientInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  apiClientInstance.interceptors.request.use(
    async (config) => {
      try {
        const token = await AsyncStorage.getItem('@auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  apiClientInstance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const status = error.response?.status;
      
      if (status === 401) {
        try {
          await AsyncStorage.removeItem('@auth_token');
          await AsyncStorage.removeItem('@auth_user');
        } catch (storageError) {
        }
      }
      
      if (!error.response) {
        const errorMessage = error.message || 'Erro de conexão';
        const isNetworkError = errorMessage.includes('Network Error') || 
                               errorMessage.includes('ECONNREFUSED') ||
                               errorMessage.includes('timeout') ||
                               error.code === 'ECONNABORTED' ||
                               error.code === 'ERR_NETWORK';
        
        if (isNetworkError) {
          const apiUrl = getApiUrl();
          const enhancedError = new Error(
            `Não foi possível conectar ao servidor. Verifique sua conexão com a internet e se o servidor está acessível em: ${apiUrl}`
          ) as any;
          enhancedError.isNetworkError = true;
          enhancedError.originalError = error;
          return Promise.reject(enhancedError);
        }
      }
      
      return Promise.reject(error);
    }
  );

  return apiClientInstance;
};

export const apiClient = new Proxy({} as AxiosInstance, {
  get(target, prop) {
    const client = createApiClient();
    const value = (client as any)[prop];
    return typeof value === 'function' ? value.bind(client) : value;
  }
});

