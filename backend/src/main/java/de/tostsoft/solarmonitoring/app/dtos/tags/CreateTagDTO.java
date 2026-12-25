package de.tostsoft.solarmonitoring.app.dtos.tags;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.*;

@Getter
@Setter
@AllArgsConstructor
@Builder
@NoArgsConstructor
public class CreateTagDTO {
    @Schema(description = "Tag ID. Null when creating a new tag, set when editing an existing tag.")
    private String id;

    @NotNull
    @Pattern(regexp = "^[A-Za-z0-9_\\-äüöÄÜÖßé ]{3,20}$", message = "name must be 3-20 characters: letters, digits, _, -, umlauts, é and spaces")
    private String name;

    @NotNull
    private Boolean locked;

    @NotNull
    @Pattern(regexp = "^#(?:[0-9a-fA-F]{3}){1,2}$", message = "color must be a hex color like #RGB or #RRGGBB")
    private String color;

    @NotNull
    private Boolean showOnStartPage;

    private Boolean showStartPageAggregation;
}
