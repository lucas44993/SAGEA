package com.app.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateAppointmentStatusRequest {

    @NotBlank(message = "Status é obrigatório")
    @Pattern(regexp = "^(completed|failed)$", message = "Status deve ser 'completed' ou 'failed'")
    private String status;
}

