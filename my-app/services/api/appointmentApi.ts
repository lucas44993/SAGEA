import { apiClient } from '../apiClient';
import { Appointment, AppointmentWithUser, CreateAppointmentRequest } from './types';

export const appointmentApi = {
  create: async (data: CreateAppointmentRequest): Promise<Appointment> => {
    const response = await apiClient.post<Appointment>('/appointments', data);
    return response.data;
  },

  getAll: async (): Promise<AppointmentWithUser[]> => {
    const response = await apiClient.get<AppointmentWithUser[]>('/appointments');
    return response.data;
  },

  getByDate: async (date: string): Promise<Appointment[]> => {
    const response = await apiClient.get<Appointment[]>(`/appointments/date/${date}`);
    return response.data;
  },

  getByUserId: async (userId: number): Promise<Appointment[]> => {
    const response = await apiClient.get<Appointment[]>(`/appointments/user/${userId}`);
    return response.data;
  },

  updateStatus: async (id: number, status: 'completed' | 'failed'): Promise<Appointment> => {
    const response = await apiClient.patch<Appointment>(`/appointments/${id}/status`, { status });
    return response.data;
  },

  getCountByTimeSlot: async (date: string, time: string): Promise<number> => {
    const response = await apiClient.get<number>(`/appointments/count?date=${date}&time=${time}`);
    return response.data;
  },

  isDateFullyBooked: async (date: string): Promise<boolean> => {
    const response = await apiClient.get<boolean>(`/appointments/check-full?date=${date}`);
    return response.data;
  },
};

