package de.tostsoft.solarmonitoring.app.dtos.users;

import de.tostsoft.solarmonitoring.lib.model.enums.NotificationType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@Builder
@AllArgsConstructor
public class CreateNotificationDTO {
    @NotNull
    private String id;

    @NotNull
    private NotificationType type;

    @Email
    @Schema(description = "Notification target. Must be a valid email address when type is Mail; ignored (set to null) when type is UserMail.")
    private String value;
}
