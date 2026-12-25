package de.tostsoft.solarmonitoring.app.dtos;

import de.tostsoft.solarmonitoring.lib.model.Permissions;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@Schema(description = "Adds a user as manager to a system. Caller must be owner or ADMIN manager of the system.")
public class AddManagerDTO {
    @NotBlank
    private String id;

    @NotBlank
    private String systemId;

    @NotNull
    private Permissions role;
}
