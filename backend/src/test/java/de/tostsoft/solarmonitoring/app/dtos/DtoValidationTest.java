package de.tostsoft.solarmonitoring.app.dtos;

import de.tostsoft.solarmonitoring.app.dtos.admin.EditUserForAdminDTO;
import de.tostsoft.solarmonitoring.app.dtos.solarsystem.EditSolarSystemDTO;
import de.tostsoft.solarmonitoring.app.dtos.solarsystem.SystemInformationsDTO;
import de.tostsoft.solarmonitoring.app.dtos.tags.CreateTagDTO;
import de.tostsoft.solarmonitoring.app.dtos.users.CreateNotificationDTO;
import de.tostsoft.solarmonitoring.app.dtos.users.PasswordResetConfirmDTO;
import de.tostsoft.solarmonitoring.app.dtos.users.PasswordResetRequestDTO;
import de.tostsoft.solarmonitoring.app.dtos.users.UserLoginDTO;
import de.tostsoft.solarmonitoring.lib.model.Permissions;
import de.tostsoft.solarmonitoring.lib.model.enums.NotificationType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.Set;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

class DtoValidationTest {

    private static Validator validator;

    @BeforeAll
    static void setUpValidator() {
        validator = Validation.buildDefaultValidatorFactory().getValidator();
    }

    private static Set<String> violatedFields(Object dto) {
        return validator.validate(dto).stream()
                .map(v -> v.getPropertyPath().toString())
                .collect(Collectors.toSet());
    }

    @Test
    void publicNameNullIsValidButTooShortIsInvalid() {
        var dto = SystemInformationsDTO.builder().name("Valid Name").publicName(null).build();
        assertThat(violatedFields(dto)).doesNotContain("publicName");

        dto.setPublicName("ab");
        assertThat(violatedFields(dto)).contains("publicName");

        dto.setPublicName("Valid Name");
        assertThat(violatedFields(dto)).doesNotContain("publicName");
    }

    @Test
    void systemNameRequiredAndPatternChecked() {
        var dto = SystemInformationsDTO.builder().name(null).build();
        assertThat(violatedFields(dto)).contains("name");

        dto.setName("ab");
        assertThat(violatedFields(dto)).contains("name");

        dto.setName("Valid Name");
        assertThat(violatedFields(dto)).doesNotContain("name");
    }

    @Test
    void electricityPriceNullValidButZeroInvalid() {
        var dto = SystemInformationsDTO.builder().name("Valid Name").electricityPrice(null).build();
        assertThat(violatedFields(dto)).doesNotContain("electricityPrice");

        dto.setElectricityPrice(0f);
        assertThat(violatedFields(dto)).contains("electricityPrice");

        dto.setElectricityPrice(0.25f);
        assertThat(violatedFields(dto)).doesNotContain("electricityPrice");
    }

    @Test
    void shortenerAllowsEmptyButValidatesPattern() {
        var dto = EditSolarSystemDTO.builder().shortener("").build();
        assertThat(violatedFields(dto)).doesNotContain("shortener");

        dto.setShortener("ab");
        assertThat(violatedFields(dto)).doesNotContain("shortener");

        dto.setShortener("a");
        assertThat(violatedFields(dto)).contains("shortener");

        dto.setShortener("this-is-too-long");
        assertThat(violatedFields(dto)).contains("shortener");
    }

    @Test
    void deyeSerialNumbersMustBeNumericList() {
        var dto = EditSolarSystemDTO.builder().deyeSunSerialNumbers("123,456").build();
        assertThat(violatedFields(dto)).doesNotContain("deyeSunSerialNumbers");

        dto.setDeyeSunSerialNumbers("");
        assertThat(violatedFields(dto)).doesNotContain("deyeSunSerialNumbers");

        dto.setDeyeSunSerialNumbers("abc");
        assertThat(violatedFields(dto)).contains("deyeSunSerialNumbers");
    }

    @Test
    void tagNameAndColorPatterns() {
        var dto = CreateTagDTO.builder().name("ab").color("#ff0000").locked(false).showOnStartPage(false).build();
        assertThat(violatedFields(dto)).contains("name");

        dto.setName("Valid Tag");
        assertThat(violatedFields(dto)).doesNotContain("name");

        dto.setColor("red");
        assertThat(violatedFields(dto)).contains("color");

        dto.setColor("#fff");
        assertThat(violatedFields(dto)).doesNotContain("color");
    }

    @Test
    void addManagerRequiredFields() {
        var dto = new AddManagerDTO(null, "", null);
        assertThat(violatedFields(dto)).containsExactlyInAnyOrder("id", "systemId", "role");

        dto = new AddManagerDTO("user-id", "system-id", Permissions.VIEW);
        assertThat(violatedFields(dto)).isEmpty();
    }

    @Test
    void notificationValueMustBeEmailWhenPresent() {
        var dto = CreateNotificationDTO.builder().id("system-id").type(NotificationType.Mail).value("not-an-email").build();
        assertThat(violatedFields(dto)).contains("value");

        dto.setValue(null);
        assertThat(violatedFields(dto)).doesNotContain("value");

        dto.setValue("user@example.com");
        assertThat(violatedFields(dto)).doesNotContain("value");
    }

    @Test
    void passwordResetRequestAllFieldsRequired() {
        var dto = new PasswordResetRequestDTO();
        assertThat(violatedFields(dto)).containsExactlyInAnyOrder("usernameOrEmail", "captchaImage", "captchaText");

        dto.setUsernameOrEmail("user");
        dto.setCaptchaImage("image");
        dto.setCaptchaText("12345");
        assertThat(violatedFields(dto)).isEmpty();
    }

    @Test
    void passwordResetConfirmValidatesTokenAndPasswordPattern() {
        var dto = new PasswordResetConfirmDTO();
        assertThat(violatedFields(dto)).containsExactlyInAnyOrder("token", "newPassword");

        dto.setToken("token");
        dto.setNewPassword("weak");
        assertThat(violatedFields(dto)).contains("newPassword");

        dto.setNewPassword("Abcdef1!xy");
        assertThat(violatedFields(dto)).isEmpty();
    }

    @Test
    void adminEditUserValidatesMailNameAndSystems() {
        var dto = EditUserForAdminDTO.builder().id("id").name("ab").mail("not-an-email").numAllowedSystems(-1).build();
        assertThat(violatedFields(dto)).contains("name", "mail", "numAllowedSystems");

        dto.setName("ValidName");
        dto.setMail("user@example.com");
        dto.setNumAllowedSystems(3);
        assertThat(violatedFields(dto)).isEmpty();
    }

    @Test
    void secretFieldsAreWriteOnlyInSchema() throws Exception {
        var loginPassword = UserLoginDTO.class.getDeclaredField("password").getAnnotation(Schema.class);
        assertThat(loginPassword).isNotNull();
        assertThat(loginPassword.writeOnly()).isTrue();

        var resetToken = PasswordResetConfirmDTO.class.getDeclaredField("token").getAnnotation(Schema.class);
        assertThat(resetToken).isNotNull();
        assertThat(resetToken.writeOnly()).isTrue();

        var resetPassword = PasswordResetConfirmDTO.class.getDeclaredField("newPassword").getAnnotation(Schema.class);
        assertThat(resetPassword).isNotNull();
        assertThat(resetPassword.writeOnly()).isTrue();
    }

}
