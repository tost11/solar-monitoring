package de.tostsoft.solarmonitoring.app;

import de.tostsoft.solarmonitoring.lib.model.User;
import de.tostsoft.solarmonitoring.lib.repository.UserRepository;
import io.jsonwebtoken.security.SignatureException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class JwtRequestFilterTest {

    private JwtRequestFilter filter;
    private UserRepository userRepository;
    private JwtUtil jwtUtil;
    private User user;
    private FilterChain chain;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        jwtUtil = mock(JwtUtil.class);
        user = mock(User.class);
        chain = mock(FilterChain.class);
        filter = new JwtRequestFilter();
        ReflectionTestUtils.setField(filter, "userRepository", userRepository);
        ReflectionTestUtils.setField(filter, "jwtUtil", jwtUtil);
        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private void stubValidToken(String jwt, String name) {
        when(jwtUtil.extractUsername(jwt)).thenReturn(name);
        when(userRepository.findByName(name)).thenReturn(user);
        when(jwtUtil.validateToken(jwt, user)).thenReturn(true);
        when(jwtUtil.extractId(jwt)).thenReturn("user-id");
        doReturn(List.of()).when(user).getAuthorities();
    }

    @Test
    void bearerHeaderAuthenticatesUser() throws Exception {
        stubValidToken("header-jwt", "alice");
        var request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer header-jwt");

        filter.doFilter(request, new MockHttpServletResponse(), chain);

        var authentication = SecurityContextHolder.getContext().getAuthentication();
        assertThat(authentication).isNotNull();
        assertThat(authentication.getPrincipal()).isSameAs(user);
        verify(chain).doFilter(any(), any());
    }

    @Test
    void cookieAuthenticatesUserAsFallback() throws Exception {
        stubValidToken("cookie-jwt", "alice");
        var request = new MockHttpServletRequest();
        request.setCookies(new Cookie("jwt", "cookie-jwt"));

        filter.doFilter(request, new MockHttpServletResponse(), chain);

        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNotNull();
        verify(chain).doFilter(any(), any());
    }

    @Test
    void bearerHeaderTakesPrecedenceOverCookie() throws Exception {
        var headerUser = mock(User.class);
        var cookieUser = mock(User.class);
        when(jwtUtil.extractUsername("header-jwt")).thenReturn("alice");
        when(jwtUtil.extractUsername("cookie-jwt")).thenReturn("bob");
        when(userRepository.findByName("alice")).thenReturn(headerUser);
        when(userRepository.findByName("bob")).thenReturn(cookieUser);
        when(jwtUtil.validateToken("header-jwt", headerUser)).thenReturn(true);
        when(jwtUtil.validateToken("cookie-jwt", cookieUser)).thenReturn(true);
        when(jwtUtil.extractId("header-jwt")).thenReturn("id-alice");
        doReturn(List.of()).when(headerUser).getAuthorities();

        var request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer header-jwt");
        request.setCookies(new Cookie("jwt", "cookie-jwt"));

        filter.doFilter(request, new MockHttpServletResponse(), chain);

        var authentication = SecurityContextHolder.getContext().getAuthentication();
        assertThat(authentication).isNotNull();
        assertThat(authentication.getPrincipal()).isSameAs(headerUser);
        verify(userRepository, never()).findByName("bob");
        verify(chain).doFilter(any(), any());
    }

    @Test
    void invalidSignatureDoesNotAuthenticateButContinuesChain() throws Exception {
        when(jwtUtil.extractUsername("bad-jwt")).thenThrow(new SignatureException("bad signature"));
        var request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer bad-jwt");

        filter.doFilter(request, new MockHttpServletResponse(), chain);

        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
        verify(chain).doFilter(any(), any());
    }

    @Test
    void noTokenDoesNotAuthenticateButContinuesChain() throws Exception {
        var request = new MockHttpServletRequest();

        filter.doFilter(request, new MockHttpServletResponse(), chain);

        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
        verify(chain).doFilter(any(), any());
        verifyNoInteractions(jwtUtil);
    }
}
