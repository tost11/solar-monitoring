package de.tostsoft.solarmonitoring.app.configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    private static final String BEARER_SCHEME = "bearerAuth";
    private static final String CLIENT_TOKEN_SCHEME = "clientToken";
    private static final String PROXY_TOKEN_SCHEME = "proxyToken";

    @Bean
    public OpenAPI solarMonitoringOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Solar Monitoring API")
                        .version("3.0.0")
                        .description("REST API of the solar monitoring backend: user, system, tag, status, token and data-push endpoints."))
                .components(new Components()
                        .addSecuritySchemes(BEARER_SCHEME, new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("JWT token obtained from /api/user/login"))
                        .addSecuritySchemes(CLIENT_TOKEN_SCHEME, new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.HEADER)
                                .name("ClientToken")
                                .description("Client token for data-push and status endpoints"))
                        .addSecuritySchemes(PROXY_TOKEN_SCHEME, new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.HEADER)
                                .name("proxyToken")
                                .description("Proxy token for failover proxy endpoints")));
    }

    @Bean
    public OpenApiCustomizer securityCustomizer() {
        return openAPI -> openAPI.getPaths().forEach((path, pathItem) ->
                pathItem.readOperationsMap().forEach((httpMethod, operation) -> {
                    if (path.startsWith("/api/solar/data") || path.startsWith("/api/status")) {
                        operation.setSecurity(List.of(new SecurityRequirement().addList(CLIENT_TOKEN_SCHEME)));
                    } else if (path.startsWith("/api/proxy")) {
                        operation.setSecurity(List.of(new SecurityRequirement().addList(PROXY_TOKEN_SCHEME)));
                    } else if (isPublic(path, httpMethod.name())) {
                        operation.setSecurity(List.of());
                    } else {
                        operation.setSecurity(List.of(new SecurityRequirement().addList(BEARER_SCHEME)));
                    }
                }));
    }

    private boolean isPublic(String path, String httpMethod) {
        if (path.equals("/api/user/login") && httpMethod.equals("POST")) {
            return true;
        }
        if (path.equals("/api/user/register")) {
            return true;
        }
        if (path.startsWith("/api/user/activate/") || path.startsWith("/api/user/password-reset/")) {
            return true;
        }
        if (path.equals("/api/system/search") && httpMethod.equals("POST")) {
            return true;
        }
        if (path.startsWith("/api/system/public/")) {
            return true;
        }
        if (path.equals("/api/tags") && httpMethod.equals("GET")) {
            return true;
        }
        if (path.equals("/api/tags/systems") || path.equals("/api/tags/startpage") || path.equals("/api/tags/byIds")) {
            return true;
        }
        if (path.startsWith("/api/tags/aggregation/") || path.startsWith("/api/influx/")) {
            return true;
        }
        return false;
    }
}
