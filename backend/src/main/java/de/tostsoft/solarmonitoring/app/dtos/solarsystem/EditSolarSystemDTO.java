package de.tostsoft.solarmonitoring.app.dtos.solarsystem;

import de.tostsoft.solarmonitoring.app.dtos.ManagerDTO;
import de.tostsoft.solarmonitoring.app.dtos.status.AllStatusResponseDTO;
import de.tostsoft.solarmonitoring.app.dtos.solarsystem.token.AccessTokenResponseDTO;
import de.tostsoft.solarmonitoring.app.dtos.tags.TagDTO;
import de.tostsoft.solarmonitoring.lib.model.enums.PublicMode;
import de.tostsoft.solarmonitoring.lib.model.enums.SolarSystemType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@Builder
@AllArgsConstructor
public class EditSolarSystemDTO {

    private String id;

    @Pattern(regexp = "^([A-Za-z0-9]{2,8})?$", message = "shortener must be 2-8 alphanumeric characters or empty")
    private String shortener;

    @NotNull
    private SolarSystemType type;

    @NotNull
    @Valid
    private SystemInformationsDTO systemInformations;

    @NotNull
    @Valid
    private ViewDataDTO viewData;

    @NotNull
    private String timezone;

    @NotNull
    private PublicMode publicMode;

    @NotNull
    @Valid
    private NamingsDTO namings;

    @Size(max = 1000)
    @Pattern(regexp = "^(\\s*\\d+\\s*(,\\s*\\d+\\s*)*)?$", message = "deyeSunSerialNumbers must be comma-separated numeric serial numbers or empty")
    private String deyeSunSerialNumbers;

    private Boolean calculateCombinedValuesAfterwards;

    private AllStatusResponseDTO status;

    //not notnull, for pushing data it is fine to be empty its separate calls
    private List<TagDTO> tags;

    //not notnull, for pushing data it is fine to be empty its separate calls
    private List<ManagerDTO> managers;

    //only populated for owners, null for non-owners
    private List<AccessTokenResponseDTO> tokens;
}
