package de.tostsoft.solarmonitoring.app.dtos.solarsystem;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.ZonedDateTime;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SystemInformationsDTO {
    @NotNull
    @Pattern(regexp = "^[A-Za-z0-9_\\-äüöÄÜÖßé ]{3,30}$", message = "name must be 3-30 characters: letters, digits, _, -, umlauts, é and spaces")
    private String name;

    @Pattern(regexp = "^[A-Za-z0-9_\\-äüöÄÜÖßé ]{3,30}$", message = "publicName must be 3-30 characters: letters, digits, _, -, umlauts, é and spaces")
    private String publicName;

    @Size(max = 300, message = "Description cannot exceed 300 characters")
    private String description;

    @Min(0)
    private Float maxInstalledSolarPower;

    @Min(0)
    private Float maxInverterOutputPower;

    @Min(0)
    private Float batteryCapacity;

    private ZonedDateTime buildingDate;

    @Positive(message = "electricityPrice must be greater than 0 when set")
    @Schema(description = "Must be greater than 0 when set. Null when omitted.")
    private Float electricityPrice;

    @Positive(message = "electricityPriceFeedIn must be greater than 0 when set")
    @Schema(description = "Must be greater than 0 when set. Null when omitted.")
    private Float electricityPriceFeedIn;
}
