import { router, Stack } from 'expo-router';
import React from 'react';
import { ScrollView, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui';
import { useCreateUser } from '@/hooks';
import { createUserStyles } from '@/styles';

export default function CreateUserScreen() {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [address, setAddress] = React.useState('');
  const [password, setPassword] = React.useState('');
  const { createNewUser, loading } = useCreateUser();

  const handleCreateUser = () => {
    createNewUser(name, email, address, password);
  };

  const handleBack = () => {
    router.push('/');
  };

  return (
    <>
      {/* Configuração do header para que o botão "Voltar" fique em branco */}
      <Stack.Screen
        options={{
          title: '',
          headerBackTitle: '', // deixa o "voltar" em branco
        }}
      />

      <ThemedView style={createUserStyles.container}>
        <ThemedView style={createUserStyles.header}>       
          <ThemedText type="title" style={createUserStyles.title}>
            Criar Novo Usuário
          </ThemedText>
        </ThemedView>

        <ScrollView style={createUserStyles.content}>
          <ThemedView style={createUserStyles.form}>
            <ThemedView style={createUserStyles.inputContainer}>
              <ThemedText style={createUserStyles.label}>Nome Completo:</ThemedText>
              <TextInput
                style={createUserStyles.input}
                value={name}
                onChangeText={setName}
                placeholder="Digite o nome completo"
                autoCapitalize="words"
                autoCorrect={false}
                placeholderTextColor="#9CA3AF"
              />
            </ThemedView>

            <ThemedView style={createUserStyles.inputContainer}>
              <ThemedText style={createUserStyles.label}>Email:</ThemedText>
              <TextInput
                style={createUserStyles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Digite o email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                placeholderTextColor="#9CA3AF"
              />
            </ThemedView>

            <ThemedView style={createUserStyles.inputContainer}>
              <ThemedText style={createUserStyles.label}>Endereço:</ThemedText>
              <TextInput
                style={[createUserStyles.input, createUserStyles.textArea]}
                value={address}
                onChangeText={setAddress}
                placeholder="Digite o endereço completo"
                multiline
                numberOfLines={3}
                placeholderTextColor="#9CA3AF"
              />
            </ThemedView>

          <ThemedView style={createUserStyles.inputContainer}>
            <ThemedText style={createUserStyles.label}>Senha:</ThemedText>
            <TextInput
              style={createUserStyles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Defina uma senha segura"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="newPassword"
              autoComplete="password-new"
              placeholderTextColor="#9CA3AF"
            />
          </ThemedView>

            <Button
              title="Criar Usuário"
              onPress={handleCreateUser}
              disabled={loading}
              loading={loading}
              variant="success"
              style={createUserStyles.createButton}
            />
          </ThemedView>
        </ScrollView>
      </ThemedView>
    </>
  );
}
