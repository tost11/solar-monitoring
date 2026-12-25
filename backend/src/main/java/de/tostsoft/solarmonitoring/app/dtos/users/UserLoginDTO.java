package de.tostsoft.solarmonitoring.app.dtos.users;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@Builder
@AllArgsConstructor
public class UserLoginDTO {

  @NotNull
  private String name;

  @NotNull
  @Schema(writeOnly = true, description = "Account password. Input only.")
  private String password;


}
