package com.app.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppointmentResponse {

    private Long id;
    private Long userId;
    private LocalDate date;
    private String time;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Campos adicionais para admin (quando incluir dados do usuário)
    private String userName;
    private String userEmail;
}

