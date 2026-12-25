package de.tostsoft.solarmonitoring.app.dtos.solarsystem;

import com.fasterxml.jackson.annotation.JsonProperty;
import de.tostsoft.solarmonitoring.lib.model.enums.SolarSystemType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.util.List;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Builder
@Schema(description = "Search criteria for systems. All fields are optional; server-side defaults are applied when fields are omitted.")
public class SolarSystemSearchDTO {

    @Schema(description = "Filter by system name (regex search, minimum 3 characters).", example = "Home")
    private String name;

    @Schema(description = "Filter by system type.")
    private SolarSystemType type;

    @Schema(description = "Filter systems by one or more tag IDs (MongoDB ObjectId strings, e.g. 664f1b2c8f4b2a1d3c4e5f6a from /api/tags).")
    private List<String> tags;

    @JsonProperty("public")
    @Schema(description = "Whether to include public systems in the result. When logged in and false, only own/managed systems are returned.", example = "true")
    private Boolean isPublic;

    @Schema(defaultValue = "0", description = "Zero-based page index. Defaults to 0 when omitted.", example = "0")
    private Integer page;

    @Schema(defaultValue = "15", description = "Page size. Defaults to 15 when omitted.", example = "15")
    private Integer size;

    @Schema(defaultValue = "name", allowableValues = {"name", "creationDate", "buildingDate"},
            description = "Sort field. Allowed values: name, creationDate, buildingDate. Defaults to name when omitted.", example = "name")
    private String sortBy;

    @Schema(defaultValue = "asc", allowableValues = {"asc", "desc"},
            description = "Sort direction. Defaults to asc when omitted.", example = "asc")
    private String sortOrder;
}
