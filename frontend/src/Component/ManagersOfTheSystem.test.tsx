import {beforeEach, describe, expect, it, vi} from "vitest";
import {render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ManagersOfTheSystem from "./ManagersOfTheSystem";
import {deleteMangerRelation, setManageUser, SolarSystemDTO} from "../api/SolarSystemAPI";
import {findUsers} from "../api/UserAPIFunctions";

vi.mock("../api/SolarSystemAPI", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/SolarSystemAPI")>();
  return {...actual, setManageUser: vi.fn(), deleteMangerRelation: vi.fn()};
});
vi.mock("../api/UserAPIFunctions", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/UserAPIFunctions")>();
  return {...actual, findUsers: vi.fn()};
});

const asSystem = (p: Partial<SolarSystemDTO>) => p as SolarSystemDTO;

const alice = {id: "user-1", userName: "alice", role: "VIEW"};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ManagersOfTheSystem requests", () => {
  it("add manager after user search calls setManageUser", async () => {
    const user = userEvent.setup();
    vi.mocked(findUsers).mockResolvedValue([{id: "user-2", name: "bob"}]);
    vi.mocked(setManageUser).mockResolvedValue([{id: "user-2", userName: "bob", role: "VIEW"}]);
    render(<ManagersOfTheSystem systemId="sys-1" initManagers={[]}/>);

    await user.type(screen.getByPlaceholderText("common.search_user"), "bob");
    await user.click(await screen.findByRole("option", {name: "bob"}, {timeout: 3000}));
    await user.click(screen.getByRole("button", {name: "components.manager.add_user"}));

    await waitFor(() => expect(setManageUser).toHaveBeenCalledWith({id: "user-2", systemId: "sys-1", role: "VIEW"}));
    await waitFor(() => expect(screen.getByText("bob")).toBeInTheDocument());
  });

  it("change manager role calls setManageUser with new role", async () => {
    const user = userEvent.setup();
    vi.mocked(setManageUser).mockResolvedValue([{...alice, role: "ADMIN"}]);
    render(<ManagersOfTheSystem systemId="sys-1" initManagers={[alice]}/>);

    await user.click(screen.getByRole("combobox", {name: "components.manager.permissions"}));
    await user.click(await screen.findByRole("option", {name: "components.manager.admin"}));

    await waitFor(() => expect(setManageUser).toHaveBeenCalledWith({id: "user-1", systemId: "sys-1", role: "ADMIN"}));
  });

  it("remove manager calls deleteMangerRelation", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteMangerRelation).mockResolvedValue(asSystem({managers: []}));
    render(<ManagersOfTheSystem systemId="sys-1" initManagers={[alice]}/>);

    await user.click(screen.getByTestId("DeleteIcon"));

    await waitFor(() => expect(deleteMangerRelation).toHaveBeenCalledWith("user-1", "sys-1"));
    await waitFor(() => expect(screen.queryByText("alice")).not.toBeInTheDocument());
  });
});
