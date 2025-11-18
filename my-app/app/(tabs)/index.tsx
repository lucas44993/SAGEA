import { router } from 'expo-router';
import React, { useState } from 'react';
import { TextInput, Alert } from 'react-native';
import { AxiosError } from 'axios';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui';
import { useAuth } from '@/hooks';
import { loginStyles } from '@/styles';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (error: any) {
      let errorMessage = 'Não foi possível fazer login.';
      
      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          errorMessage = 'Email ou senha incorretos. Verifique suas credenciais e tente novamente.';
        } else if (error.response?.status === 400) {
          const errorData = error.response?.data as any;
          errorMessage = errorData?.message || 'Dados inválidos. Verifique os campos preenchidos.';
        } else if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
          errorMessage = 'A conexão demorou muito. Verifique sua internet e tente novamente.';
        } else if (error.message === 'Network Error' || !error.response) {
          errorMessage = 'Não foi possível conectar ao servidor.\n\nVerifique sua conexão com a internet e tente novamente.';
        } else if (error.response?.status === 500) {
          errorMessage = 'Erro no servidor. Tente novamente em alguns instantes.';
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else {
          errorMessage = 'Ocorreu um erro inesperado. Tente novamente.';
        }
      }
      
      Alert.alert('Erro ao fazer login', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = () => {
    router.push('/create-user' as any);
  };

  return (
    <ThemedView style={loginStyles.container}>
      <ThemedView style={loginStyles.header}>
        <ThemedText type="title" style={loginStyles.title}>
          Sistema de Agendamento
        </ThemedText>
        <ThemedText style={loginStyles.subtitle}>
          Faça login para acessar o sistema
        </ThemedText>
      </ThemedView>

      <ThemedView style={loginStyles.form}>
        <ThemedView style={loginStyles.inputContainer}>
          <ThemedText style={loginStyles.label}>Email:</ThemedText>
          <TextInput
            style={loginStyles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Digite seu email"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="#9CA3AF"
            autoCorrect={false}
          />
        </ThemedView>

        <ThemedView style={loginStyles.inputContainer}>
          <ThemedText style={loginStyles.label}>Senha:</ThemedText>
          <TextInput
            style={loginStyles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Digite sua senha"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="password"
            autoComplete="password"
            placeholderTextColor="#9CA3AF"
          />
        </ThemedView>

        <Button
          title="Entrar"
          onPress={handleLogin}
          disabled={loading}
          loading={loading}
          variant="primary"
          style={loginStyles.loginButton}
        />

        <Button
          title="Criar Novo Usuário"
          onPress={handleCreateUser}
          variant="success"
          style={loginStyles.createUserButton}
        />
      </ThemedView>
    </ThemedView>
  );
}
