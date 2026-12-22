import {beforeEach, describe, expect, it, vi} from "vitest";
import {render, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TokenManagement from "./TokenManagement";
import {
  AccessTokenResponseDTO,
  createShareLink,
  createSystemToken,
  deleteSystemToken,
  listShareLinks,
  revokeShareLink,
  ShareLinkResponseDTO,
  TokenPurpose,
} from "../api/SolarSystemAPI";

vi.mock("../api/SolarSystemAPI", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/SolarSystemAPI")>();
  return {
    ...actual,
    createSystemToken: vi.fn(),
    deleteSystemToken: vi.fn(),
    updateSystemToken: vi.fn(),
    createShareLink: vi.fn(),
    updateShareLink: vi.fn(),
    listShareLinks: vi.fn(),
    revokeShareLink: vi.fn(),
    cleanupShareLink: vi.fn(),
  };
});

const token: AccessTokenResponseDTO = {
  id: "tok-1",
  name: "Token1",
  purpose: TokenPurpose.DATA_PUSH_REST,
  createdAt: "2026-01-01T00:00:00Z",
};

const link: ShareLinkResponseDTO = {
  id: "link-1",
  manual: false,
  level: "ALL",
  revoked: false,
  createdAt: "2026-01-01T00:00:00Z",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(listShareLinks).mockResolvedValue([]);
  vi.mocked(deleteSystemToken).mockResolvedValue(undefined);
  vi.mocked(revokeShareLink).mockResolvedValue(undefined);
});

describe("TokenManagement requests", () => {
  it("loads share links on mount", async () => {
    render(<TokenManagement systemId="sys-1" initialTokens={[]}/>);

    await waitFor(() => expect(listShareLinks).toHaveBeenCalledWith("sys-1"));
  });

  it("create token calls createSystemToken with dto", async () => {
    const user = userEvent.setup();
    vi.mocked(createSystemToken).mockResolvedValue({
      id: "tok-new",
      name: "MyToken",
      purpose: TokenPurpose.DATA_PUSH_REST,
      createdAt: "2026-01-01T00:00:00Z",
      token: "secret-token",
    });
    render(<TokenManagement systemId="sys-1" initialTokens={[]}/>);

    await user.click(screen.getByRole("button", {name: "views.edit_system.tokens_create"}));
    await user.type(screen.getByLabelText("views.edit_system.tokens_name_label"), "MyToken");
    await user.click(screen.getByRole("button", {name: "common.create"}));

    await waitFor(() => expect(createSystemToken).toHaveBeenCalledWith("sys-1", {
      name: "MyToken",
      purpose: TokenPurpose.DATA_PUSH_REST,
      expiresAt: undefined,
    }));
  });

  it("delete token calls deleteSystemToken with system and token id", async () => {
    const user = userEvent.setup();
    render(<TokenManagement systemId="sys-1" initialTokens={[token]}/>);

    await user.click(screen.getByTestId("DeleteIcon"));

    await waitFor(() => expect(deleteSystemToken).toHaveBeenCalledWith("sys-1", "tok-1"));
    await waitFor(() => expect(screen.queryByText("Token1")).not.toBeInTheDocument());
  });

  it("create share link calls createShareLink with defaults", async () => {
    const user = userEvent.setup();
    vi.mocked(createShareLink).mockResolvedValue({...link, id: "link-new", secret: "abc"});
    render(<TokenManagement systemId="sys-1" initialTokens={[]}/>);

    await user.click(screen.getByRole("button", {name: "views.edit_system.sharelinks_create"}));
    await user.click(screen.getByRole("button", {name: "common.create"}));

    await waitFor(() => expect(createShareLink).toHaveBeenCalledWith("sys-1", {
      level: "ALL",
      maxUses: undefined,
      secret: undefined,
      expiresAt: undefined,
      tokenExpiresAt: undefined,
      notes: undefined,
    }));
  });

  it("revoke share link calls revokeShareLink with system and link id", async () => {
    const user = userEvent.setup();
    vi.mocked(listShareLinks).mockResolvedValue([link]);
    render(<TokenManagement systemId="sys-1" initialTokens={[]}/>);

    await user.click(await screen.findByTestId("BlockIcon"));

    await waitFor(() => expect(revokeShareLink).toHaveBeenCalledWith("sys-1", "link-1"));
  });
});
