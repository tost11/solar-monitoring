package de.tostsoft.solarmonitoring.app.user;

import de.tostsoft.solarmonitoring.app.AppBaseTest;
import de.tostsoft.solarmonitoring.app.dtos.admin.EditUserForAdminDTO;
import de.tostsoft.solarmonitoring.lib.model.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.HttpClientErrorException;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Collections;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

public class UserTest extends AppBaseTest {

    @BeforeEach
    public void prepare() {
        clearDatabase();
    }

    @Test
    public void checkUniqueMailRestrainAnZero(){

        var user1 = addUser(false,"test1");

        var user2 = addUser(false,"test2");

        userRepository.save(user1);
        userRepository.save(user2);
    }

    @Test
    public void checkDeleteAtWorking(){
        var user = addUser(false);

        user = userRepository.save(user);

        assertThat(userRepository.findById(user.getId())).isNotEmpty();

        user.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        user = userRepository.save(user);

        assertThat(userRepository.findById(user.getId())).isEmpty();
    }

    @Test
    public void adminEditWithInvalidMailRejected() {
        addUser(true, "admin");
        var target = addUser(false, "test2");
        var jwt = signIn("admin");

        var dto = EditUserForAdminDTO.builder().id(target.getId()).name("test2").mail("not-an-email")
                .numAllowedSystems(3).isAdmin(false).isDeleted(false).build();
        var ex = assertThrows(HttpClientErrorException.class,
                () -> doRestRequest("api/user/admin/edit", dto, HttpMethod.POST, Collections.singletonMap("Cookie", "jwt=" + jwt)));
        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    public void adminEditWithNegativeSystemsRejected() {
        addUser(true, "admin");
        var target = addUser(false, "test2");
        var jwt = signIn("admin");

        var dto = EditUserForAdminDTO.builder().id(target.getId()).name("test2").mail("new@mail.de")
                .numAllowedSystems(-1).isAdmin(false).isDeleted(false).build();
        var ex = assertThrows(HttpClientErrorException.class,
                () -> doRestRequest("api/user/admin/edit", dto, HttpMethod.POST, Collections.singletonMap("Cookie", "jwt=" + jwt)));
        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    public void adminEditValid() {
        addUser(true, "admin");
        var target = addUser(false, "test2");
        var jwt = signIn("admin");

        var dto = EditUserForAdminDTO.builder().id(target.getId()).name("test2").mail("new@mail.de")
                .numAllowedSystems(3).isAdmin(false).isDeleted(false).build();
        var res = doRestRequest("api/user/admin/edit", dto, HttpMethod.POST, Collections.singletonMap("Cookie", "jwt=" + jwt));
        assertThat(res.getStatusCode()).isEqualTo(HttpStatus.OK);
    }

}
