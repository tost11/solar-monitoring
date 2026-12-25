package de.tostsoft.solarmonitoring.app.dtos.solarsystem.sharelink;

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
public class ShareResolveRequestDTO {
    @NotBlank
    private String systemId;

    @NotBlank
    @Schema(writeOnly = true, description = "Share link secret. Input only.")
    private String secret;
}
