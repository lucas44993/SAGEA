export { useAuth } from '@/context/AuthContext';

export type { User, Appointment, AppointmentWithUser } from '@/services/api/types';

import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { userApi } from '@/services/api/userApi';
import { appointmentApi } from '@/services/api/appointmentApi';
import { AxiosError } from 'axios';
import type { Appointment, AppointmentWithUser } from '@/services/api/types';

export const useCreateUser = () => {
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);

  const createNewUser = async (name: string, email: string, address: string, password: string) => {
    if (!name || !email || !address || !password) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Erro', 'Por favor, insira um email válido');
      return;
    }

    setLoading(true);

    try {
      await register(name, email, address, password);
    } catch (error: any) {
      let errorMessage = 'Não foi possível criar o usuário.';
      
      if (error instanceof AxiosError) {
        if (error.response?.status === 409) {
          errorMessage = 'Este email já está cadastrado. Tente fazer login ou use outro email.';
        } else if (error.response?.status === 403) {
          errorMessage = 'Acesso negado. Entre em contato com o suporte.';
        } else if (error.response?.status === 400) {
          const errorData = error.response?.data as any;
          if (errorData?.errors) {
            const errors = Object.values(errorData.errors) as string[];
            errorMessage = errors.join('\n');
          } else {
            errorMessage = errorData?.message || 'Dados inválidos. Verifique se todos os campos estão preenchidos corretamente.';
          }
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
      
      Alert.alert('Erro ao criar usuário', errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return { createNewUser, loading };
};

export const useAppointments = () => {
  const [appointments, setAppointments] = useState<AppointmentWithUser[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const data = await appointmentApi.getAll();
      setAppointments(data);
    } catch (error) {
      let errorMessage = 'Não foi possível carregar os agendamentos.';
      
      if (error instanceof AxiosError) {
        if (error.message === 'Network Error' || !error.response) {
          errorMessage = 'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.';
        } else if (error.response?.status === 401) {
          errorMessage = 'Sua sessão expirou. Faça login novamente.';
        } else if (error.response?.status === 403) {
          errorMessage = 'Você não tem permissão para acessar estes dados.';
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else {
          errorMessage = 'Ocorreu um erro ao carregar os dados. Tente novamente.';
        }
      }
      
      Alert.alert('Erro', errorMessage);
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: 'completed' | 'failed') => {
    try {
      await appointmentApi.updateStatus(id, status);
      
      setAppointments((prevAppointments) =>
        prevAppointments.map((appointment) =>
          appointment.id === id ? { ...appointment, status } : appointment
        )
      );

      const statusText = status === 'completed' ? 'concluída' : 'falhou';
      Alert.alert('Status Atualizado', `Entrega marcada como ${statusText}`);
    } catch (error) {
      let errorMessage = 'Não foi possível atualizar o status.';
      
      if (error instanceof AxiosError) {
        if (error.message === 'Network Error' || !error.response) {
          errorMessage = 'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.';
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else {
          errorMessage = 'Ocorreu um erro ao atualizar. Tente novamente.';
        }
      }
      
      Alert.alert('Erro', errorMessage);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  return { appointments, loading, updateStatus, loadAppointments };
};

export const useUserSchedule = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [timeSlots, setTimeSlots] = useState<
    Array<{ id: string; label: string; available: boolean; count: number }>
  >([]);
  const [loading, setLoading] = useState(false);

  const loadTimeSlots = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const dateString = selectedDate.toISOString().split('T')[0];
      const slots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

      const slotsData = await Promise.all(
        slots.map(async (time) => {
          const count = await appointmentApi.getCountByTimeSlot(dateString, time);
          return {
            id: time,
            label: time,
            available: count < 2,
            count,
          };
        })
      );

      setTimeSlots(slotsData);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os horários disponíveis. Verifique sua conexão e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTimeSlots();
  }, [selectedDate, user]);

  const handleTimeSlotSelect = (timeSlot: string) => {
    const slot = timeSlots.find((s) => s.id === timeSlot);
    if (!slot?.available) {
      Alert.alert('Horário Indisponível', 'Este horário não está disponível');
      return;
    }
    setSelectedTimeSlot(timeSlot);
  };

  const handleSchedule = async () => {
    if (!selectedTimeSlot) {
      Alert.alert('Erro', 'Por favor, selecione um horário');
      return;
    }

    if (!user) {
      Alert.alert('Erro', 'Usuário não encontrado');
      return;
    }

    setLoading(true);

    try {
      const dateString = selectedDate.toISOString().split('T')[0];

      const isFullyBooked = await appointmentApi.isDateFullyBooked(dateString);
      if (isFullyBooked) {
        Alert.alert(
          'Dia Lotado',
          'Este dia já atingiu a capacidade máxima. Por favor, escolha outro dia.'
        );
        return;
      }

      const currentCount = await appointmentApi.getCountByTimeSlot(dateString, selectedTimeSlot);
      if (currentCount >= 2) {
        Alert.alert(
          'Horário Indisponível',
          'Este horário foi ocupado por outro usuário. Por favor, escolha outro horário.'
        );
        await loadTimeSlots();
        return;
      }

      await appointmentApi.create({
        userId: user.id,
        date: dateString,
        time: selectedTimeSlot,
      });

      Alert.alert(
        'Agendamento Confirmado',
        `Seu agendamento foi confirmado para:\n${formatDate(selectedDate)}\nHorário: ${selectedTimeSlot}`,
        [
          {
            text: 'OK',
            onPress: () => {
              loadTimeSlots();
              setSelectedTimeSlot(null);
            },
          },
        ]
      );
    } catch (error) {
      let errorMessage = 'Não foi possível criar o agendamento.';
      
      if (error instanceof AxiosError) {
        if (error.response?.status === 400) {
          const errorData = error.response?.data as any;
          errorMessage = errorData?.message || 'Dados inválidos. Verifique a data e horário selecionados.';
        } else if (error.message === 'Network Error' || !error.response) {
          errorMessage = 'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.';
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else {
          errorMessage = 'Ocorreu um erro ao criar o agendamento. Tente novamente.';
        }
      }
      
      Alert.alert('Erro', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
    setSelectedTimeSlot(null);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return {
    selectedDate,
    selectedTimeSlot,
    timeSlots,
    loading,
    handleTimeSlotSelect,
    handleSchedule,
    handleDateChange,
    formatDate,
    loadTimeSlots,
  };
};

export const useUserDeliveries = () => {
  const { user } = useAuth();
  const [userDeliveries, setUserDeliveries] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const loadUserDeliveries = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await appointmentApi.getByUserId(user.id);
      setUserDeliveries(data);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar suas entregas. Verifique sua conexão e tente novamente.');
      setUserDeliveries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserDeliveries();
  }, [user]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return { userDeliveries, loading, formatDate, loadUserDeliveries };
};

export const useSession = () => {
  const { user, isLoading } = useAuth();
  return { user, loading: isLoading };
};
