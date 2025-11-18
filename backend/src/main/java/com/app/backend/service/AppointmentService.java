package com.app.backend.service;

import com.app.backend.dto.request.CreateAppointmentRequest;
import com.app.backend.dto.request.UpdateAppointmentStatusRequest;
import com.app.backend.dto.response.AppointmentResponse;
import com.app.backend.exception.BadRequestException;
import com.app.backend.exception.ResourceNotFoundException;
import com.app.backend.model.Appointment;
import com.app.backend.model.User;
import com.app.backend.repository.AppointmentRepository;
import com.app.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;

    private static final List<String> VALID_TIMES = Arrays.asList("09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00");
    private static final int MAX_CAPACITY = 2;

    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("Usuário não autenticado");
        }
        User user = (User) authentication.getPrincipal();
        return user.getId();
    }

    private boolean isAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return false;
        }
        return authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    @Transactional
    public AppointmentResponse createAppointment(CreateAppointmentRequest request) {
        LocalDate today = LocalDate.now();
        if (request.getDate().isBefore(today)) {
            throw new BadRequestException("Não é possível agendar para uma data no passado");
        }

        if (!VALID_TIMES.contains(request.getTime())) {
            throw new BadRequestException("Horário inválido. Horários permitidos: " + VALID_TIMES);
        }

        Long userId = getCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));

        List<Appointment> existingAppointments = appointmentRepository.findByDateAndTimeWithLock(
                request.getDate(), request.getTime());

        long count = existingAppointments.size();
        if (count >= MAX_CAPACITY) {
            throw new BadRequestException("Horário não disponível. Capacidade máxima atingida.");
        }

        if (isDayCompletelyFull(request.getDate())) {
            throw new BadRequestException("Dia completamente lotado. Escolha outro dia.");
        }

        Appointment appointment = Appointment.builder()
                .user(user)
                .date(request.getDate())
                .time(request.getTime())
                .status("pending")
                .build();

        Appointment saved = appointmentRepository.save(appointment);
        return mapToResponse(saved);
    }

    public List<AppointmentResponse> getAllAppointments() {
        if (!isAdmin()) {
            throw new BadRequestException("Apenas administradores podem listar todos os agendamentos");
        }

        List<Appointment> appointments = appointmentRepository.findAllWithUser();
        return appointments.stream()
                .map(this::mapToResponseWithUser)
                .collect(Collectors.toList());
    }

    public List<AppointmentResponse> getAppointmentsByDate(LocalDate date) {
        Long userId = getCurrentUserId();
        
        if (isAdmin()) {
            List<Appointment> appointments = appointmentRepository.findByDateOrderByTimeAsc(date);
            return appointments.stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
        } else {
            List<Appointment> appointments = appointmentRepository.findByDateAndUserIdOrderByTimeAsc(date, userId);
            return appointments.stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
        }
    }

    public List<AppointmentResponse> getAppointmentsByUser(Long userId) {
        Long currentUserId = getCurrentUserId();
        
        if (!isAdmin() && !userId.equals(currentUserId)) {
            throw new BadRequestException("Você não tem permissão para ver agendamentos de outros usuários");
        }

        List<Appointment> appointments = appointmentRepository.findByUserIdOrderByDateDescTimeAsc(userId);
        return appointments.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public AppointmentResponse updateAppointmentStatus(Long id, UpdateAppointmentStatusRequest request) {
        if (!isAdmin()) {
            throw new BadRequestException("Apenas administradores podem atualizar o status de agendamentos");
        }

        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Agendamento não encontrado"));

        if (!"pending".equals(appointment.getStatus())) {
            throw new BadRequestException("Apenas agendamentos com status 'pending' podem ser atualizados");
        }

        appointment.setStatus(request.getStatus());
        Appointment updated = appointmentRepository.save(appointment);
        return mapToResponse(updated);
    }

    public long countAppointmentsByDateAndTime(LocalDate date, String time) {
        return appointmentRepository.countByDateAndTimeAndStatusIn(date, time);
    }

    public boolean isDayCompletelyFull(LocalDate date) {
        for (String time : VALID_TIMES) {
            long count = appointmentRepository.countByDateAndTimeAndStatusIn(date, time);
            if (count < MAX_CAPACITY) {
                return false;
            }
        }
        return true;
    }

    private AppointmentResponse mapToResponse(Appointment appointment) {
        return AppointmentResponse.builder()
                .id(appointment.getId())
                .userId(appointment.getUser().getId())
                .date(appointment.getDate())
                .time(appointment.getTime())
                .status(appointment.getStatus())
                .createdAt(appointment.getCreatedAt())
                .updatedAt(appointment.getUpdatedAt())
                .build();
    }

    private AppointmentResponse mapToResponseWithUser(Appointment appointment) {
        AppointmentResponse response = mapToResponse(appointment);
        response.setUserName(appointment.getUser().getName());
        response.setUserEmail(appointment.getUser().getEmail());
        return response;
    }
}

