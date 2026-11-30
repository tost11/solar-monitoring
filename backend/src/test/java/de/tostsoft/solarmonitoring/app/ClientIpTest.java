package de.tostsoft.solarmonitoring.app;

import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ClientIpTest {

    @Mock
    private HttpServletRequest request;

    @Test
    void resolve_whenTrustForwardedHeadersFalse_shouldIgnoreXForwardedFor() {
        lenient().when(request.getHeader("X-Forwarded-For")).thenReturn("10.0.0.1");
        when(request.getRemoteAddr()).thenReturn("192.168.1.100");

        String ip = ClientIp.resolve(request, false);

        assertThat(ip).isEqualTo("192.168.1.100");
    }

    @Test
    void resolve_whenTrustForwardedHeadersTrue_shouldUseXForwardedFor() {
        when(request.getHeader("X-Forwarded-For")).thenReturn("10.0.0.1");
        lenient().when(request.getRemoteAddr()).thenReturn("192.168.1.100");

        String ip = ClientIp.resolve(request, true);

        assertThat(ip).isEqualTo("10.0.0.1");
    }

    @Test
    void resolve_whenTrustForwardedHeadersTrue_butHeaderMissing_shouldFallbackToRemoteAddr() {
        when(request.getHeader("X-Forwarded-For")).thenReturn(null);
        when(request.getRemoteAddr()).thenReturn("192.168.1.100");

        String ip = ClientIp.resolve(request, true);

        assertThat(ip).isEqualTo("192.168.1.100");
    }

    @Test
    void resolve_whenXForwardedForHasMultipleIps_shouldUseFirst() {
        when(request.getHeader("X-Forwarded-For")).thenReturn("10.0.0.1, 10.0.0.2, 10.0.0.3");
        lenient().when(request.getRemoteAddr()).thenReturn("192.168.1.100");

        String ip = ClientIp.resolve(request, true);

        assertThat(ip).isEqualTo("10.0.0.1");
    }

    @Test
    void resolve_whenTrustForwardedHeadersFalse_attackerCannotSpoofIp() {
        lenient().when(request.getHeader("X-Forwarded-For")).thenReturn("1.1.1.1");
        when(request.getRemoteAddr()).thenReturn("192.168.1.100");

        String ip = ClientIp.resolve(request, false);

        assertThat(ip).isEqualTo("192.168.1.100");
    }
}
