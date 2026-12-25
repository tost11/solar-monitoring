package de.tostsoft.solarmonitoring.app.dtos.admin;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@Builder
@AllArgsConstructor
@Schema(description = "Admin endpoint to edit a user. Caller must be admin.")
public class EditUserForAdminDTO {
    @NotNull
    private String id;

    @NotNull
    @Pattern(regexp = "^[A-Za-z0-9_\\-äüöÄÜÖßé]{3,30}$", message = "name must be 3-30 characters: letters, digits, _, -, umlauts and é")
    private String name;

    private boolean isAdmin;

    @Min(0)
    private int numAllowedSystems;

    private boolean isDeleted;

    @Email
    private String mail;
}
