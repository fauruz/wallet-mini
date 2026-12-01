package com.example.wallet.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record TopUpRequest(
        @NotNull(message = "Vui lòng nhập số tiền")
        @DecimalMin(value = "1", message = "Số tiền phải lớn hơn 0")
        @Digits(integer = 17, fraction = 0, message = "Số tiền không được có phần thập phân")
        BigDecimal amount
) {}
