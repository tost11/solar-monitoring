package de.tostsoft.solarmonitoring.app.dtos.users;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
@Schema(description = "Confirm a password reset with the token from the reset email and a new password.")
public class PasswordResetConfirmDTO {
    @NotBlank
    @Schema(writeOnly = true, description = "Password reset token from the reset email. Input only.")
    private String token;

    @NotBlank
    @Pattern(regexp = "^(?=.*[A-ZÄÜÖ])(?=.*[a-zäüöß])(?=.*\\d)(?=.*[@$%*#?!&])[A-ZÄÖÜa-zäöüß\\d@$!%*#?&]{10,64}$",
            message = "Password must be 10-64 characters and contain uppercase, lowercase, digit and special character (@$%*#?!&)")
    @Schema(writeOnly = true, description = "New password (10-64 chars, upper/lower/digit/special). Input only.")
    private String newPassword;
}
