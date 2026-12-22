import {beforeEach, describe, expect, it, vi} from "vitest";
import {render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import StatusTab from "./StatusTab";
import {addBooleanStatus, deleteBooleanStatus, setBooleanStatus} from "../../api/SolarSystemAPI";

vi.mock("../../api/SolarSystemAPI", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../api/SolarSystemAPI")>();
  return {...actual, addBooleanStatus: vi.fn(), deleteBooleanStatus: vi.fn(), setBooleanStatus: vi.fn()};
});

const heatingStatus = {name: "Heating", lastSet: new Date("2026-01-01T00:00:00Z"), value: false};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(deleteBooleanStatus).mockResolvedValue(undefined);
});

describe("StatusTab requests", () => {
  it("toggle status calls setBooleanStatus with new value", async () => {
    const user = userEvent.setup();
    vi.mocked(setBooleanStatus).mockResolvedValue({...heatingStatus, value: true});
    render(<StatusTab systemId="sys-1" initialStatuses={[heatingStatus]}/>);

    await user.click(screen.getByLabelText("Heating"));

    await waitFor(() => expect(setBooleanStatus).toHaveBeenCalledWith("sys-1", "Heating", true));
  });

  it("add status calls addBooleanStatus with system id and name", async () => {
    const user = userEvent.setup();
    vi.mocked(addBooleanStatus).mockResolvedValue({name: "NewStatus", lastSet: new Date(), value: false});
    render(<StatusTab systemId="sys-1" initialStatuses={[]}/>);

    await user.type(screen.getByLabelText("views.edit_system.status_add_header"), "NewStatus");
    await user.click(screen.getByRole("button", {name: "views.edit_system.status_add"}));

    await waitFor(() => expect(addBooleanStatus).toHaveBeenCalledWith("sys-1", "NewStatus"));
    await waitFor(() => expect(screen.getByLabelText("NewStatus")).toBeInTheDocument());
  });

  it("delete status calls deleteBooleanStatus with system id and name", async () => {
    const user = userEvent.setup();
    render(<StatusTab systemId="sys-1" initialStatuses={[heatingStatus]}/>);

    await user.click(screen.getByTestId("DeleteIcon"));

    await waitFor(() => expect(deleteBooleanStatus).toHaveBeenCalledWith("sys-1", "Heating"));
    await waitFor(() => expect(screen.queryByLabelText("Heating")).not.toBeInTheDocument());
  });
});
