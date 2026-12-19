package com.appgastos.gastos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ContaAPagarRequest(
        @NotBlank String titulo,
        @NotNull @Positive BigDecimal valor,
        @NotNull LocalDate dataVencimento,
        boolean pago) {
}