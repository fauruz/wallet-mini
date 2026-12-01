package com.example.wallet.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest (
        @NotBlank(message = "Vui lòng nhập email")
        @Email(message = "Email không đúng định dạng")
        @Pattern(
                regexp = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)+$",
                message = "Email không đúng định dạng"
        )
        String email,

        @NotBlank(message = "Vui lòng nhập mật khẩu")
        @Size(min = 8, message = "Mật khẩu tối thiểu 8 ký tự")
        String password
){}
