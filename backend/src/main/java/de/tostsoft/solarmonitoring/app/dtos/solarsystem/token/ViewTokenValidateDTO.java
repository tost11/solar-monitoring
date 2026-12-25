package de.tostsoft.solarmonitoring.app.dtos.solarsystem.token;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Builder
@Getter
@Setter
public class ViewTokenValidateDTO {
    @NotBlank
    private String systemId;

    @NotBlank
    @Schema(writeOnly = true, description = "View token password. Input only.")
    private String password;
}
