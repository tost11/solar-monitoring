import {beforeEach, describe, expect, it, vi} from "vitest";
import {fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {MemoryRouter} from "react-router-dom";
import moment from "moment-timezone";
import CreateSystemView from "./CreateSystemView";
import {
  createSystem,
  EditSolarSystemDTO,
  NamingsDTO,
  patchSystem,
  SolarSystemPublicMode,
  SolarSystemType,
  SystemInformationsDTO,
  ViewData,
} from "../api/SolarSystemAPI";
import {DEFAULT_GRAPH_FILTERS} from "../Component/SystemForm/types";

vi.mock("../api/SolarSystemAPI", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/SolarSystemAPI")>();
  return {...actual, createSystem: vi.fn(), patchSystem: vi.fn(), updateStatistics: vi.fn()};
});
vi.mock("../Component/TokenSelectionModal", () => ({default: () => null}));
vi.mock("../Component/modal/DeleteSystemModal", () => ({default: () => null}));

const mockedCreate = vi.mocked(createSystem);
const mockedPatch = vi.mocked(patchSystem);

const asDto = (p: Partial<EditSolarSystemDTO>) => p as EditSolarSystemDTO;

const VIEW_DATA_DEFAULTS: ViewData = {
  defaultDelay: undefined,
  hideTotalConsumption: false,
  showGridInfo: false,
  totalPricingPublicOverride: false,
  productionForTotalPricing: false,
  hasTemperature: false,
  batteryVoltage: undefined,
  maxSolarVoltage: undefined,
  totalFilter: [],
  graphFilter: [...DEFAULT_GRAPH_FILTERS],
};

const SYSTEM_INFO_DEFAULTS: SystemInformationsDTO = {
  name: "",
  publicName: undefined,
  description: undefined,
  buildingDate: undefined,
  electricityPrice: undefined,
  electricityPriceFeedIn: undefined,
  maxInstalledSolarPower: undefined,
  maxInverterOutputPower: undefined,
  batteryCapacity: undefined,
};

const NAMINGS_DEFAULTS: NamingsDTO = {
  devices: {}, inputsDC: {}, inputsAC: {}, outputsDC: {}, outputsAC: {}, batteries: {}, grids: {},
};

type DtoPatch = Omit<Partial<EditSolarSystemDTO>, "namings" | "viewData" | "systemInformations"> & {
  namings?: Partial<NamingsDTO>
  viewData?: Partial<ViewData>
  systemInformations?: Partial<SystemInformationsDTO>
};

const expectedCreateDto = (type: SolarSystemType, patch: DtoPatch = {}): EditSolarSystemDTO => {
  const {viewData, systemInformations, namings, ...rest} = patch;
  return {
    id: undefined,
    name: "",
    type,
    timezone: moment.tz.guess(),
    publicMode: SolarSystemPublicMode.NONE,
    shortener: undefined,
    deyeSunSerialNumbers: undefined,
    calculateCombinedValuesAfterwards: false,
    ...rest,
    viewData: {...VIEW_DATA_DEFAULTS, ...viewData},
    systemInformations: {...SYSTEM_INFO_DEFAULTS, ...systemInformations},
    namings: {...NAMINGS_DEFAULTS, ...namings},
  };
};

const editData: EditSolarSystemDTO = {
  id: "sys-1",
  name: "Old Name",
  type: SolarSystemType.SELFMADE,
  timezone: "Europe/Berlin",
  publicMode: SolarSystemPublicMode.NONE,
  systemInformations: {name: "Old Name", publicName: "Public Name"},
  viewData: {},
  namings: {devices: {}, batteries: {}, inputsAC: {}, inputsDC: {}, outputsAC: {}, outputsDC: {}, grids: {}},
};

const expectedEditDto = (patch: DtoPatch = {}): EditSolarSystemDTO => {
  const {viewData, systemInformations, namings, ...rest} = patch;
  return {
    id: "sys-1",
    name: "Old Name",
    type: SolarSystemType.SELFMADE,
    timezone: "Europe/Berlin",
    publicMode: SolarSystemPublicMode.NONE,
    shortener: undefined,
    deyeSunSerialNumbers: undefined,
    calculateCombinedValuesAfterwards: false,
    ...rest,
    viewData: {...VIEW_DATA_DEFAULTS, ...viewData},
    systemInformations: {...SYSTEM_INFO_DEFAULTS, name: "Old Name", publicName: "Public Name", ...systemInformations},
    namings: {...NAMINGS_DEFAULTS, ...namings},
  };
};

const renderView = (data?: EditSolarSystemDTO) =>
  render(<MemoryRouter><CreateSystemView data={data}/></MemoryRouter>);

beforeEach(() => {
  vi.clearAllMocks();
  mockedCreate.mockResolvedValue(asDto({id: "new-id"}));
  mockedPatch.mockResolvedValue(asDto({}));
});

const fillGeneral = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText("views.create_system.system_name"), "TestSystem");
  await user.type(screen.getByLabelText("views.create_system.public_name"), "PublicName");
  await user.type(screen.getByLabelText("views.create_system.description"), "Some description");
  fireEvent.change(screen.getByLabelText("common.creation_date"), {target: {value: "2024-05-01"}});
  await user.click(screen.getByText("system_common.public_mode_none"));
  await user.click(await screen.findByRole("option", {name: "system_common.public_mode_all"}));
};

const selectSystemType = async (user: ReturnType<typeof userEvent.setup>, optionName: string) => {
  await user.click(screen.getByText("components.solarsystem.types.selfmade"));
  await user.click(await screen.findByRole("option", {name: optionName}));
};

const fillHardware = async (user: ReturnType<typeof userEvent.setup>, panels: boolean, battery: boolean) => {
  await user.click(screen.getByRole("tab", {name: "views.create_system.tab_hardware"}));
  if (panels) {
    fireEvent.change(screen.getByLabelText("views.create_system.max_solar_voltage"), {target: {value: "450"}});
    fireEvent.change(screen.getByLabelText("views.create_system.max_installed_solar_power"), {target: {value: "5000"}});
  }
  if (battery) {
    fireEvent.change(screen.getByLabelText("system_common.battery_voltage"), {target: {value: "12"}});
    fireEvent.change(screen.getByLabelText("views.create_system.battery_capacity"), {target: {value: "10"}});
  }
  await user.click(screen.getByLabelText("views.create_system.temperature"));
  fireEvent.change(screen.getByLabelText("views.create_system.max_inverter_output_power"), {target: {value: "4000"}});
};

const fillPricing = async (user: ReturnType<typeof userEvent.setup>, viewSwitches: boolean) => {
  await user.click(screen.getByRole("tab", {name: "views.create_system.tab_pricing"}));
  fireEvent.change(screen.getByLabelText("views.create_system.electricity_price"), {target: {value: "0.25"}});
  fireEvent.change(screen.getByLabelText("views.create_system.electricity_price_feed_in"), {target: {value: "0.05"}});
  if (viewSwitches) {
    await user.click(screen.getByLabelText("views.create_system.total_pricing"));
    await user.click(screen.getByLabelText("views.create_system.total_pricing_override"));
  }
};

const fillDisplay = async (user: ReturnType<typeof userEvent.setup>, viewSettings: boolean, gridInfo: boolean) => {
  await user.click(screen.getByRole("tab", {name: "views.create_system.tab_display"}));
  if (viewSettings) {
    await user.click(screen.getByLabelText("views.create_system.total_consumption"));
    if (gridInfo) {
      await user.click(screen.getByLabelText("views.create_system.show_grid_info"));
    }
    fireEvent.change(screen.getByLabelText("views.create_system.delay"), {target: {value: "60"}});
  }
  await user.type(screen.getByLabelText("views.create_system.total_filters_filter_name"), "PROD");
  await user.click(screen.getByRole("button", {name: "views.create_system.total_filters_add_button"}));
  await user.click(screen.getByRole("combobox"));
  await user.click(await screen.findByRole("option", {name: "graph_filter.INPUT_WATT_DC"}));
  await user.click(screen.getByRole("button", {name: "views.create_system.graph_filters_add_button"}));
};

const addNaming = async (user: ReturnType<typeof userEvent.setup>, headingText: string, ids: string[], name: string) => {
  const heading = screen.getByText(headingText);
  const row = heading.parentElement?.parentElement as HTMLElement;
  await user.click(within(row).getByRole("button"));
  const dialog = within(await screen.findByRole("dialog"));
  if (ids.length === 2) {
    await user.type(dialog.getByLabelText("common.device-sub Id"), ids[0]);
    await user.type(dialog.getByLabelText("Id"), ids[1]);
  } else {
    await user.type(dialog.getByLabelText("Id"), ids[0]);
  }
  await user.type(dialog.getByLabelText("common.name"), name);
  await user.click(dialog.getByRole("button", {name: "common.save"}));
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
};

const fillDevices = async (user: ReturnType<typeof userEvent.setup>, steps: {heading: string; ids: string[]; name: string}[]) => {
  await user.click(screen.getByRole("tab", {name: "views.create_system.tab_devices"}));
  for (const step of steps) {
    await addNaming(user, step.heading, step.ids, step.name);
  }
};

const fillAdvanced = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole("tab", {name: "views.create_system.tab_advanced"}));
  await user.type(screen.getByLabelText("views.create_system.shortner"), "shorty");
  await user.type(screen.getByLabelText("views.create_system.deye_serials"), "SN123,SN456");
  await user.click(screen.getByLabelText("views.create_system.calculate_afterwards"));
};

const createAndAssert = async (user: ReturnType<typeof userEvent.setup>, expected: EditSolarSystemDTO) => {
  await user.click(screen.getByRole("button", {name: "views.create_system.create"}));
  await waitFor(() => expect(mockedCreate).toHaveBeenCalledTimes(1));
  expect(mockedCreate).toHaveBeenCalledWith(expected);
};

const filledCommon = {
  name: "TestSystem",
  shortener: "shorty",
  deyeSunSerialNumbers: "SN123,SN456",
  calculateCombinedValuesAfterwards: true,
  publicMode: SolarSystemPublicMode.ALL,
  systemInformations: {
    name: "TestSystem",
    publicName: "PublicName",
    description: "Some description",
    buildingDate: moment("2024-05-01").tz(moment.tz.guess()).startOf("day").toISOString(),
    electricityPrice: 0.25,
    electricityPriceFeedIn: 0.05,
    maxInverterOutputPower: 4000,
  },
  viewData: {
    hasTemperature: true,
    totalFilter: ["PROD"],
    graphFilter: [...DEFAULT_GRAPH_FILTERS, "INPUT_WATT_DC"],
  },
};

describe("CreateSystemView requests", () => {
  it("create system sends exact DTO", async () => {
    const user = userEvent.setup();
    renderView();

    await user.type(screen.getByLabelText("views.create_system.system_name"), "My System");
    await createAndAssert(user, expectedCreateDto(SolarSystemType.SELFMADE, {
      name: "My System",
      systemInformations: {name: "My System"},
    }));
  });

  it("edit system sends exact DTO with updated name", async () => {
    const user = userEvent.setup();
    renderView(editData);

    const nameField = screen.getByLabelText("views.create_system.system_name");
    await user.clear(nameField);
    await user.type(nameField, "New Name");
    await user.click(screen.getByRole("button", {name: "views.create_system.edit"}));

    await waitFor(() => expect(mockedPatch).toHaveBeenCalledTimes(1));
    expect(mockedPatch).toHaveBeenCalledWith(expectedEditDto({
      name: "New Name",
      systemInformations: {name: "New Name"},
    }));
  });

  it("edit system maps number fields and clears empty optional values", async () => {
    const user = userEvent.setup();
    renderView(editData);

    await user.click(screen.getByRole("tab", {name: "views.create_system.tab_hardware"}));
    fireEvent.change(screen.getByLabelText("views.create_system.max_installed_solar_power"), {target: {value: "5000"}});
    await user.click(screen.getByRole("tab", {name: "views.create_system.tab_general"}));
    await user.clear(screen.getByLabelText("views.create_system.public_name"));
    await user.click(screen.getByRole("button", {name: "views.create_system.edit"}));

    await waitFor(() => expect(mockedPatch).toHaveBeenCalledTimes(1));
    expect(mockedPatch).toHaveBeenCalledWith(expectedEditDto({
      systemInformations: {maxInstalledSolarPower: 5000, publicName: undefined},
    }));
  });

  it("SELFMADE: all values of this type mapped exactly", async () => {
    const user = userEvent.setup();
    renderView();
    await fillGeneral(user);
    await fillHardware(user, true, true);
    await fillPricing(user, true);
    await fillDisplay(user, true, false);
    await fillDevices(user, [
      {heading: "common.devices", ids: ["1"], name: "Device1"},
      {heading: "common.inputs common.dc", ids: ["1", "1"], name: "InputDC1"},
      {heading: "common.inputs common.ac", ids: ["2", "1"], name: "InputAC1"},
      {heading: "common.output common.dc", ids: ["3", "1"], name: "OutputDC1"},
      {heading: "common.outputs common.ac", ids: ["4", "1"], name: "OutputAC1"},
      {heading: "common.batteries", ids: ["5", "1"], name: "Battery1"},
    ]);
    await fillAdvanced(user);

    await createAndAssert(user, expectedCreateDto(SolarSystemType.SELFMADE, {
      ...filledCommon,
      viewData: {
        ...filledCommon.viewData,
        maxSolarVoltage: 450,
        batteryVoltage: 12,
        productionForTotalPricing: true,
        totalPricingPublicOverride: true,
        hideTotalConsumption: true,
        defaultDelay: 60,
      },
      systemInformations: {...filledCommon.systemInformations, maxInstalledSolarPower: 5000, batteryCapacity: 10},
      namings: {
        devices: {"1": "Device1"},
        inputsDC: {"1-1": "InputDC1"},
        inputsAC: {"2-1": "InputAC1"},
        outputsDC: {"3-1": "OutputDC1"},
        outputsAC: {"4-1": "OutputAC1"},
        batteries: {"5-1": "Battery1"},
        grids: {},
      },
    }));
  });

  it("SIMPLE: all values of this type mapped exactly", async () => {
    const user = userEvent.setup();
    renderView();
    await selectSystemType(user, "components.solarsystem.types.simple");
    await fillGeneral(user);
    await fillHardware(user, true, false);
    await fillPricing(user, false);
    await fillDisplay(user, false, false);
    await fillDevices(user, [
      {heading: "common.devices", ids: ["1"], name: "Device1"},
      {heading: "common.inputs", ids: ["1", "1"], name: "InputDC1"},
      {heading: "common.outputs", ids: ["4", "1"], name: "OutputAC1"},
    ]);
    await fillAdvanced(user);

    await createAndAssert(user, expectedCreateDto(SolarSystemType.SIMPLE, {
      ...filledCommon,
      viewData: {...filledCommon.viewData, maxSolarVoltage: 450},
      systemInformations: {...filledCommon.systemInformations, maxInstalledSolarPower: 5000},
      namings: {
        devices: {"1": "Device1"},
        inputsDC: {"1-1": "InputDC1"},
        outputsAC: {"4-1": "OutputAC1"},
      },
    }));
  });

  it("VERY_SIMPLE: all values of this type mapped exactly", async () => {
    const user = userEvent.setup();
    renderView();
    await selectSystemType(user, "components.solarsystem.types.very_simple");
    await fillGeneral(user);
    await fillHardware(user, false, false);
    await fillPricing(user, false);
    await fillDisplay(user, false, false);
    await fillDevices(user, [
      {heading: "common.devices", ids: ["1"], name: "Device1"},
      {heading: "common.inputs", ids: ["1", "1"], name: "InputDC1"},
    ]);
    await fillAdvanced(user);

    await createAndAssert(user, expectedCreateDto(SolarSystemType.VERY_SIMPLE, {
      ...filledCommon,
      namings: {
        devices: {"1": "Device1"},
        inputsDC: {"1-1": "InputDC1"},
      },
    }));
  });

  it("GRID: all values of this type mapped exactly", async () => {
    const user = userEvent.setup();
    renderView();
    await selectSystemType(user, "components.solarsystem.types.grid");
    await fillGeneral(user);
    await fillHardware(user, true, false);
    await fillPricing(user, true);
    await fillDisplay(user, true, true);
    await fillDevices(user, [
      {heading: "common.devices", ids: ["1"], name: "Device1"},
      {heading: "common.inputs", ids: ["1", "1"], name: "InputDC1"},
      {heading: "common.outputs", ids: ["4", "1"], name: "OutputAC1"},
      {heading: "common.grids", ids: ["6", "1"], name: "Grid1"},
    ]);
    await fillAdvanced(user);

    await createAndAssert(user, expectedCreateDto(SolarSystemType.GRID, {
      ...filledCommon,
      viewData: {
        ...filledCommon.viewData,
        maxSolarVoltage: 450,
        productionForTotalPricing: true,
        totalPricingPublicOverride: true,
        hideTotalConsumption: true,
        showGridInfo: true,
        defaultDelay: 60,
      },
      systemInformations: {...filledCommon.systemInformations, maxInstalledSolarPower: 5000},
      namings: {
        devices: {"1": "Device1"},
        inputsDC: {"1-1": "InputDC1"},
        outputsAC: {"4-1": "OutputAC1"},
        grids: {"6-1": "Grid1"},
      },
    }));
  });

  it("GRID_BATTERY: all values of this type mapped exactly", async () => {
    const user = userEvent.setup();
    renderView();
    await selectSystemType(user, "components.solarsystem.types.grid_battery");
    await fillGeneral(user);
    await fillHardware(user, true, true);
    await fillPricing(user, true);
    await fillDisplay(user, true, true);
    await fillDevices(user, [
      {heading: "common.devices", ids: ["1"], name: "Device1"},
      {heading: "common.inputs", ids: ["1", "1"], name: "InputDC1"},
      {heading: "common.outputs", ids: ["4", "1"], name: "OutputAC1"},
      {heading: "common.batteries", ids: ["5", "1"], name: "Battery1"},
      {heading: "common.grids", ids: ["6", "1"], name: "Grid1"},
    ]);
    await fillAdvanced(user);

    await createAndAssert(user, expectedCreateDto(SolarSystemType.GRID_BATTERY, {
      ...filledCommon,
      viewData: {
        ...filledCommon.viewData,
        maxSolarVoltage: 450,
        batteryVoltage: 12,
        productionForTotalPricing: true,
        totalPricingPublicOverride: true,
        hideTotalConsumption: true,
        showGridInfo: true,
        defaultDelay: 60,
      },
      systemInformations: {...filledCommon.systemInformations, maxInstalledSolarPower: 5000, batteryCapacity: 10},
      namings: {
        devices: {"1": "Device1"},
        inputsDC: {"1-1": "InputDC1"},
        outputsAC: {"4-1": "OutputAC1"},
        batteries: {"5-1": "Battery1"},
        grids: {"6-1": "Grid1"},
      },
    }));
  });
});
