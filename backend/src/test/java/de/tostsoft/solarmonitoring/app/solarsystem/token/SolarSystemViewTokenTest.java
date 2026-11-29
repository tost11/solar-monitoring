package de.tostsoft.solarmonitoring.app.solarsystem.token;

import de.tostsoft.solarmonitoring.app.dtos.solarsystem.sharelink.ShareLinkCreateDTO;
import de.tostsoft.solarmonitoring.app.dtos.solarsystem.token.CreateAccessTokenDTO;
import de.tostsoft.solarmonitoring.lib.model.CurrentValues;
import de.tostsoft.solarmonitoring.lib.model.TotalValues;
import de.tostsoft.solarmonitoring.lib.model.enums.PublicMode;
import de.tostsoft.solarmonitoring.lib.model.enums.TokenPurpose;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.HttpClientErrorException;

import java.time.LocalDateTime;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

public class SolarSystemViewTokenTest extends ShareLinkTestBase {

    private String createViewToken(String level) {
        var link = createLink(ownerJwt, ShareLinkCreateDTO.builder().level(level).build());
        return resolve(system.getId(), link.get("secret").asText()).get("password").asText();
    }

    // --- single factory path ---

    @Test
    public void directViewTokenCreation_rejected() {
        var dto = CreateAccessTokenDTO.builder()
                .name("view-token")
                .purpose(TokenPurpose.VIEW)
                .build();
        var ex = assertThrows(HttpClientErrorException.class,
                () -> doRestRequest("api/system/tokens/" + system.getId(), dto, HttpMethod.POST, authHeader(ownerJwt)));
        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(ex.getResponseBodyAsString()).contains("access links");
    }

    // --- anonymous access via /api/system/public/{id} (permitAll) ---

    @Test
    public void viewToken_anonymous_grantsAccessToNonPublicSystem() {
        var token = createViewToken("ALL");
        var resp = getPublicSystem(token);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
    }

    @Test
    public void noToken_anonymous_nonPublicSystem_forbidden() {
        var ex = assertThrows(HttpClientErrorException.class, () -> getPublicSystem(null));
        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    }

    @Test
    public void wrongToken_anonymous_forbidden() {
        createViewToken("ALL");
        var ex = assertThrows(HttpClientErrorException.class, () -> getPublicSystem("not-the-right-token"));
        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    }

    @Test
    public void expiredViewToken_anonymous_forbidden() {
        var link = createLink(ownerJwt, ShareLinkCreateDTO.builder().level("ALL").build());
        var stored = getLink(link.get("id").asText());
        stored.setTokenExpiresAt(LocalDateTime.now().minusHours(1));
        shareLinkRepository.save(stored);

        var token = resolve(system.getId(), link.get("secret").asText()).get("password").asText();
        var ex = assertThrows(HttpClientErrorException.class, () -> getPublicSystem(token));
        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    }

    // --- logged-in user without any system access ---

    @Test
    public void viewToken_loggedInUserWithoutAccess_grantsAccess() {
        var token = createViewToken("ALL");
        var resp = doRequest("api/system/" + system.getId(), HttpMethod.GET,
                Map.of("Cookie", "jwt=" + viewerJwt, "X-View-Token", token));
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
    }

    @Test
    public void noToken_loggedInUserWithoutAccess_forbidden() {
        var ex = assertThrows(HttpClientErrorException.class,
                () -> doRequest("api/system/" + system.getId(), HttpMethod.GET, Map.of("Cookie", "jwt=" + viewerJwt)));
        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    }

    // --- influx data path ---

    @Test
    public void viewToken_influxData_grantsAccess() {
        var token = createViewToken("ALL");
        var resp = doRequest("api/influx/latest?systemId=" + system.getId() + "&duration=5", HttpMethod.GET, Map.of("X-View-Token", token));
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
    }

    @Test
    public void noToken_influxData_nonPublicSystem_forbidden() {
        var ex = assertThrows(HttpClientErrorException.class,
                () -> doRequest("api/influx/latest?systemId=" + system.getId() + "&duration=5", HttpMethod.GET, Map.of()));
        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    }

    // --- data filtering by token level (totalData + currentValues) ---

    private void fillSystemData() {
        var sys = getSystem();
        sys.setTotalValues(TotalValues.builder()
                .producedKWH(100f)
                .consumedKWH(50f)
                .gridConsumedKWH(30f)
                .gridFeedInKWH(20f)
                .calcConsumedKWH(40f)
                .producedKWHPrice(10f)
                .consumedKWHPrice(5f)
                .gridConsumedKWHPrice(3f)
                .gridFeedInKWHPrice(2f)
                .calcConsumedKWHPrice(4f)
                .build());
        sys.setCurrentValues(CurrentValues.builder()
                .lastSet(System.currentTimeMillis())
                .inputWatt(1f)
                .outputWatt(2f)
                .gridWatt(3f)
                .batteryVoltage(40f)
                .batteryPercentage(50f)
                .batteryWatt(6f)
                .build());
        solarSystemRepository.save(sys);
    }

    @Test
    public void productionToken_influxData_hidesConsumptionAndPrices() {
        fillSystemData();
        var token = createViewToken("PRODUCTION");
        var resp = doRequest("api/influx/latest?systemId=" + system.getId() + "&duration=5", HttpMethod.GET, Map.of("X-View-Token", token));
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        var root = tree(resp);

        var total = root.path("totalData");
        assertThat(total.path("producedKWH").asInt()).isEqualTo(100);
        assertThat(total.path("consumedKWH").isMissingNode()).isTrue();
        assertThat(total.path("gridConsumedKWH").isMissingNode()).isTrue();
        assertThat(total.path("gridFeedInKWH").isMissingNode()).isTrue();
        assertThat(total.path("calcOverallConsumedKWH").isMissingNode()).isTrue();
        assertThat(total.path("producedKWHPrice").isMissingNode()).isTrue();
        assertThat(total.path("consumedKWHPrice").isMissingNode()).isTrue();

        var current = root.path("currentValues");
        assertThat(current.path("inputWatt").asInt()).isEqualTo(1);
        assertThat(current.path("outputWatt").isMissingNode()).isTrue();
        assertThat(current.path("gridWatt").isMissingNode()).isTrue();
        assertThat(current.path("batteryVoltage").isMissingNode()).isTrue();
        assertThat(current.path("batteryPercentage").isMissingNode()).isTrue();
        assertThat(current.path("batteryWatt").isMissingNode()).isTrue();
    }

    @Test
    public void allToken_influxData_includesConsumptionWithoutPrices() {
        fillSystemData();
        var token = createViewToken("ALL");
        var resp = doRequest("api/influx/latest?systemId=" + system.getId() + "&duration=5", HttpMethod.GET, Map.of("X-View-Token", token));
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        var root = tree(resp);

        var total = root.path("totalData");
        assertThat(total.path("producedKWH").asInt()).isEqualTo(100);
        assertThat(total.path("consumedKWH").asInt()).isEqualTo(50);
        assertThat(total.path("gridConsumedKWH").asInt()).isEqualTo(30);
        assertThat(total.path("gridFeedInKWH").asInt()).isEqualTo(20);
        assertThat(total.path("calcOverallConsumedKWH").asInt()).isEqualTo(40);
        assertThat(total.path("producedKWHPrice").isMissingNode()).isTrue();
        assertThat(total.path("consumedKWHPrice").isMissingNode()).isTrue();
        assertThat(total.path("gridConsumedKWHPrice").isMissingNode()).isTrue();
        assertThat(total.path("gridFeedInKWHPrice").isMissingNode()).isTrue();

        var current = root.path("currentValues");
        assertThat(current.path("inputWatt").asInt()).isEqualTo(1);
        assertThat(current.path("outputWatt").asInt()).isEqualTo(2);
        assertThat(current.path("gridWatt").asInt()).isEqualTo(3);
        assertThat(current.path("batteryVoltage").asInt()).isEqualTo(40);
        assertThat(current.path("batteryPercentage").asInt()).isEqualTo(50);
        assertThat(current.path("batteryWatt").asInt()).isEqualTo(6);
    }

    // --- token grants more access than the public mode ---

    @Test
    public void allToken_onProductionPublicSystem_grantsMoreThanPublic() {
        system.setPublicMode(PublicMode.PRODUCTION);
        solarSystemRepository.save(system);

        var withoutToken = getPublicSystem(null);
        assertThat(withoutToken.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(tree(withoutToken).path("publicFlagOnlyProduction").asBoolean(false)).isTrue();

        var token = createViewToken("ALL");
        var withToken = getPublicSystem(token);
        assertThat(withToken.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(tree(withToken).path("publicFlagOnlyProduction").asBoolean(false)).isFalse();
    }

    // --- PRODUCTION level grants production-only view on a non-public system ---

    @Test
    public void productionToken_onNonPublicSystem_grantsProductionOnlyView() {
        var token = createViewToken("PRODUCTION");
        var resp = getPublicSystem(token);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(tree(resp).path("publicFlagOnlyProduction").asBoolean(false)).isTrue();
    }

    @Test
    public void allToken_onNonPublicSystem_grantsFullView() {
        var token = createViewToken("ALL");
        var resp = getPublicSystem(token);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(tree(resp).path("publicFlagOnlyProduction").asBoolean(false)).isFalse();
    }

    // --- POST /api/system/public/tokens/validate (frontend re-open guard) ---

    @Test
    public void validateToken_valid_returnsTrueWithLevel() {
        var token = createViewToken("ALL");
        var resp = doRestRequest("api/system/public/tokens/validate",
                Map.of("systemId", system.getId(), "password", token), HttpMethod.POST);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        var node = tree(resp);
        assertThat(node.get("valid").asBoolean()).isTrue();
        assertThat(node.get("level").asText()).isEqualTo("ALL");
    }

    @Test
    public void validateToken_productionLevel_returnsProductionLevel() {
        var token = createViewToken("PRODUCTION");
        var resp = doRestRequest("api/system/public/tokens/validate",
                Map.of("systemId", system.getId(), "password", token), HttpMethod.POST);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        var node = tree(resp);
        assertThat(node.get("valid").asBoolean()).isTrue();
        assertThat(node.get("level").asText()).isEqualTo("PRODUCTION");
    }

    @Test
    public void validateToken_wrongPassword_returnsFalse() {
        createViewToken("ALL");
        var resp = doRestRequest("api/system/public/tokens/validate",
                Map.of("systemId", system.getId(), "password", "wrong-password-1"), HttpMethod.POST);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(tree(resp).get("valid").asBoolean()).isFalse();
    }

    // --- brute-force protection on validate (filter, key viewvalidate:<systemId>) ---

    @Test
    public void validateToken_eightWrongPasswords_locksSystem() {
        var token = createViewToken("ALL");

        for (int i = 0; i < 8; i++) {
            var resp = doRestRequest("api/system/public/tokens/validate",
                    Map.of("systemId", system.getId(), "password", "wrong-password-" + i), HttpMethod.POST);
            assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(tree(resp).get("valid").asBoolean()).isFalse();
        }

        var lockout = accountLockoutRepository.findByUsername("viewvalidate:" + system.getId());
        assertThat(lockout).isPresent();
        assertThat(lockout.get().getFailedAttempts()).isEqualTo(8);

        // locked: even the correct password is rejected with 401
        var ex = assertThrows(HttpClientErrorException.class,
                () -> doRestRequest("api/system/public/tokens/validate",
                        Map.of("systemId", system.getId(), "password", token), HttpMethod.POST));
        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    public void validateToken_failuresThenSuccess_noLockout() {
        var token = createViewToken("ALL");

        for (int i = 0; i < 3; i++) {
            doRestRequest("api/system/public/tokens/validate",
                    Map.of("systemId", system.getId(), "password", "wrong-password-" + i), HttpMethod.POST);
        }
        var resp = doRestRequest("api/system/public/tokens/validate",
                Map.of("systemId", system.getId(), "password", token), HttpMethod.POST);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(tree(resp).get("valid").asBoolean()).isTrue();
        assertThat(accountLockoutRepository.findByUsername("viewvalidate:" + system.getId())).isEmpty();
    }
}
