package de.tostsoft.solarmonitoring.app.swagger;

import de.tostsoft.solarmonitoring.app.SolarmonitoringApplication;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(classes = SolarmonitoringApplication.class, webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "springdoc.api-docs.enabled=false",
                "springdoc.swagger-ui.enabled=false"
        })
class SwaggerDisabledTest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Test
    void apiDocsNotServedWhenDisabled() {
        var response = restTemplate.getForEntity("/v3/api-docs", String.class);

        // the SPA fallback answers with index.html (status 200), so check the content, not the status
        assertThat(response.getBody()).doesNotContain("\"openapi\"");
    }

    @Test
    void swaggerUiNotServedWhenDisabled() {
        var response = restTemplate.getForEntity("/swagger-ui/index.html", String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }
}
