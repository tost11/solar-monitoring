package de.tostsoft.solarmonitoring.app.dtos.users;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
@Schema(description = "Request a password reset. Requires a valid captcha.")
public class PasswordResetRequestDTO {
    @NotBlank
    private String usernameOrEmail;

    @NotBlank
    @Schema(writeOnly = true, description = "CAPTCHA image data (Base64). Input only.")
    private String captchaImage;

    @NotBlank
    @Schema(writeOnly = true, description = "CAPTCHA text. Input only.")
    private String captchaText;
}
