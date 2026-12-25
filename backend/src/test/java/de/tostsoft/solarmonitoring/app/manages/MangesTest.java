package de.tostsoft.solarmonitoring.app.manages;

import de.tostsoft.solarmonitoring.app.AppBaseTest;
import de.tostsoft.solarmonitoring.app.dtos.AddManagerDTO;
import de.tostsoft.solarmonitoring.lib.model.Manages;
import de.tostsoft.solarmonitoring.lib.model.Permissions;
import de.tostsoft.solarmonitoring.lib.model.enums.SolarSystemType;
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

public class MangesTest extends AppBaseTest {

    @BeforeEach
    public void prepare() {
        clearDatabase();
    }

    @Test
    public void checkDeleteAttWorking(){

        var user1 = addUser(false,"test1");
        var user2 = addUser(false,"test2");

        var system = addSolarSystemForUser(user1, SolarSystemType.GRID);

        var manges = Manages.builder()
                .id(null)
                .user(user2)
                .permission(Permissions.ADMIN)
                .solarSystem(system)
                .build();

        manges = managesRepository.save(manges);

        assertThat(managesRepository.findById(manges.getId())).isNotEmpty();

        manges.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        manges = managesRepository.save(manges);

        assertThat(managesRepository.findById(manges.getId())).isEmpty();
    }

    @Test
    public void addManagerWithBlankIdRejected() {
        var owner = addUser(false, "owner");
        var system = addSolarSystemForUser(owner, SolarSystemType.GRID);
        var jwt = signIn("owner");

        var dto = new AddManagerDTO("", system.getId(), Permissions.VIEW);
        var ex = assertThrows(HttpClientErrorException.class,
                () -> doRestRequest("api/system/addManageBy", dto, HttpMethod.POST, Collections.singletonMap("Cookie", "jwt=" + jwt)));
        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    public void addManagerWithNullRoleRejected() {
        var owner = addUser(false, "owner");
        var target = addUser(false, "test2");
        var system = addSolarSystemForUser(owner, SolarSystemType.GRID);
        var jwt = signIn("owner");

        var dto = new AddManagerDTO(target.getId(), system.getId(), null);
        var ex = assertThrows(HttpClientErrorException.class,
                () -> doRestRequest("api/system/addManageBy", dto, HttpMethod.POST, Collections.singletonMap("Cookie", "jwt=" + jwt)));
        assertThat(ex.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    public void addManagerValid() {
        var owner = addUser(false, "owner");
        var target = addUser(false, "test2");
        var system = addSolarSystemForUser(owner, SolarSystemType.GRID);
        var jwt = signIn("owner");

        var dto = new AddManagerDTO(target.getId(), system.getId(), Permissions.VIEW);
        var res = doRestRequest("api/system/addManageBy", dto, HttpMethod.POST, Collections.singletonMap("Cookie", "jwt=" + jwt));
        assertThat(res.getStatusCode()).isEqualTo(HttpStatus.OK);
    }
}
