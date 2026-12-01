package com.example.wallet.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record TransferRequest(
        @NotBlank(message = "Vui lòng nhập email")
        @Email(message = "Email không đúng định dạng")
        @Pattern(
                regexp = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)+$",
                message = "Email không đúng định dạng"
        )
        String toEmail,

        @NotNull(message = "Vui lòng nhập số tiền")
        @DecimalMin(value = "1", message = "Số tiền phải lớn hơn 0")
        @Digits(integer = 17, fraction = 0, message = "Số tiền không được có phần thập phân")
        BigDecimal amount
) {}
