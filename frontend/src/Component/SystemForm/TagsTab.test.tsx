import {beforeEach, describe, expect, it, vi} from "vitest";
import {render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TagsTab from "./TagsTab";
import {
  apiAddTagToSystem,
  apiGetAvailableTags,
  apiRemoveTagFromSystem,
  TagDTO,
} from "../../api/UserAPIFunctions";

vi.mock("../../api/UserAPIFunctions", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../api/UserAPIFunctions")>();
  return {...actual, apiGetAvailableTags: vi.fn(), apiAddTagToSystem: vi.fn(), apiRemoveTagFromSystem: vi.fn()};
});

const existingTag: TagDTO = {id: "tag-1", name: "Home", color: "#ff0000"};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(apiAddTagToSystem).mockResolvedValue(undefined);
  vi.mocked(apiRemoveTagFromSystem).mockResolvedValue(undefined);
});

describe("TagsTab requests", () => {
  it("remove tag calls apiRemoveTagFromSystem with system and tag id", async () => {
    const user = userEvent.setup();
    render(<TagsTab systemId="sys-1" initialTags={[existingTag]}/>);

    await user.click(screen.getByTestId("CancelIcon"));

    await waitFor(() => expect(apiRemoveTagFromSystem).toHaveBeenCalledWith("sys-1", "tag-1"));
    await waitFor(() => expect(screen.queryByText("Home")).not.toBeInTheDocument());
  });

  it("add tag calls apiAddTagToSystem with system and tag id", async () => {
    const user = userEvent.setup();
    vi.mocked(apiGetAvailableTags).mockResolvedValue([{id: "tag-2", name: "Garage", color: "#00ff00"}]);
    render(<TagsTab systemId="sys-1" initialTags={[]}/>);

    await user.click(screen.getByRole("button", {name: "views.edit_system.tag_add"}));
    await user.click(await screen.findByRole("button", {name: "Garage"}));

    await waitFor(() => expect(apiAddTagToSystem).toHaveBeenCalledWith("sys-1", "tag-2"));
    await waitFor(() => expect(screen.getByText("Garage")).toBeInTheDocument());
  });
});
