import moment from "moment-timezone";
import {EditSolarSystemDTO, SolarSystemPublicMode, SolarSystemType} from "../../api/SolarSystemAPI";

export const AVAILABLE_GRAPH_FILTERS = [
  "INPUT_WATT_DC", "INPUT_WATT_AC", "INPUT_WATT_COMBINED", "INPUT_VOLTAGE_DC", "INPUT_VOLTAGE_AC",
  "INPUT_AMPERE_DC", "INPUT_AMPERE_AC", "INPUT_FREQUENCY",
  "OUTPUT_WATT_DC", "OUTPUT_WATT_AC", "OUTPUT_WATT_COMBINED", "OUTPUT_VOLTAGE_DC", "OUTPUT_VOLTAGE_AC",
  "OUTPUT_AMPERE_DC", "OUTPUT_AMPERE_AC", "OUTPUT_FREQUENCY", "OUTPUT_TOTAL_CONSUMPTION",
  "BATTERY_WATT", "BATTERY_VOLTAGE", "BATTERY_AMPERE", "BATTERY_SOC",
  "GRID_WATT", "GRID_VOLTAGE", "GRID_AMPERE", "GRID_FREQUENCY",
  "MORE_TEMPERATURE"
];

export const DEFAULT_GRAPH_FILTERS = [
  "INPUT_WATT_AC", "INPUT_VOLTAGE_AC", "INPUT_AMPERE_AC", "INPUT_FREQUENCY",
  "OUTPUT_WATT_DC", "OUTPUT_VOLTAGE_DC", "OUTPUT_AMPERE_DC",
  "INPUT_AMPERE_DC", "OUTPUT_AMPERE_AC", "BATTERY_AMPERE", "GRID_AMPERE"
];

export function defaultGraphFilters(type?: SolarSystemType): string[] {
  if (type === SolarSystemType.GRID || type === SolarSystemType.GRID_BATTERY) {
    return DEFAULT_GRAPH_FILTERS.filter(f => f !== "GRID_AMPERE")
  }
  return DEFAULT_GRAPH_FILTERS
}

export interface SystemFormState {
  systemName: string
  shortener: string
  systemType: SolarSystemType
  publicName: string
  description: string
  buildingDate: moment.Moment | undefined
  batteryCapacity: number | undefined
  electricityPrice: number | undefined
  electricityPriceFeedIn: number | undefined
  maxInstalledSolarPower: number | undefined
  maxInverterOutputPower: number | undefined
  calculateCombinedValuesAfterwards: boolean
  defaultDelay: number | undefined
  productionForTotalPricing: boolean
  totalPricingPublicOverride: boolean
  hideTotalConsumption: boolean
  showGridInfo: boolean
  hasTemperature: boolean
  batteryVoltage: number | undefined
  maxSolarVoltage: number | undefined
  timezone: string
  publicMode: SolarSystemPublicMode
  deyeSunSerialNumbers: string
  namingsDevices: {[key: string]: string}
  namingsInputsDC: {[key: string]: string}
  namingsInputsAC: {[key: string]: string}
  namingsOutputsDC: {[key: string]: string}
  namingsOutputsAC: {[key: string]: string}
  namingsBatteries: {[key: string]: string}
  namingsGrids: {[key: string]: string}
  totalFilter: string[]
  graphFilter: string[]
}

export interface SystemFormTabProps {
  values: SystemFormState
  update: (patch: Partial<SystemFormState>) => void
  loading?: boolean
}

export function createFormState(data?: EditSolarSystemDTO): SystemFormState {
  return {
    systemName: data?.systemInformations?.name || "",
    shortener: data?.shortener || "",
    systemType: data?.type || SolarSystemType.SELFMADE,
    publicName: data?.systemInformations?.publicName || "",
    description: data?.systemInformations?.description || "",
    buildingDate: data?.systemInformations?.buildingDate ? moment(data.systemInformations.buildingDate) : undefined,
    batteryCapacity: data?.systemInformations?.batteryCapacity,
    electricityPrice: data?.systemInformations?.electricityPrice,
    electricityPriceFeedIn: data?.systemInformations?.electricityPriceFeedIn,
    maxInstalledSolarPower: data?.systemInformations?.maxInstalledSolarPower,
    maxInverterOutputPower: data?.systemInformations?.maxInverterOutputPower,
    calculateCombinedValuesAfterwards: data?.calculateCombinedValuesAfterwards ?? false,
    defaultDelay: data?.viewData?.defaultDelay,
    productionForTotalPricing: data?.viewData?.productionForTotalPricing ?? false,
    totalPricingPublicOverride: data?.viewData?.totalPricingPublicOverride ?? false,
    hideTotalConsumption: data?.viewData?.hideTotalConsumption ?? false,
    showGridInfo: data?.viewData?.showGridInfo ?? false,
    hasTemperature: data?.viewData?.hasTemperature !== undefined ? data.viewData.hasTemperature : false,
    batteryVoltage: data?.viewData?.batteryVoltage,
    maxSolarVoltage: data?.viewData?.maxSolarVoltage,
    timezone: data?.timezone || moment.tz.guess(),
    publicMode: data?.publicMode || SolarSystemPublicMode.NONE,
    deyeSunSerialNumbers: data?.deyeSunSerialNumbers || "",
    namingsDevices: data?.namings?.devices || {},
    namingsInputsDC: data?.namings?.inputsDC || {},
    namingsInputsAC: data?.namings?.inputsAC || {},
    namingsOutputsDC: data?.namings?.outputsDC || {},
    namingsOutputsAC: data?.namings?.outputsAC || {},
    namingsBatteries: data?.namings?.batteries || {},
    namingsGrids: data?.namings?.grids || {},
    totalFilter: data?.viewData?.totalFilter ? Array.from(data.viewData.totalFilter) : [],
    graphFilter: data?.viewData?.graphFilter ? Array.from(data.viewData.graphFilter) : defaultGraphFilters(data?.type)
  }
}

export function isBatteryType(type: SolarSystemType) {
  return type == SolarSystemType.SELFMADE || type == SolarSystemType.GRID_BATTERY;
}

export function parseFloatFromInput(input: string) {
  if (input != "") {
    let ret = parseFloat(input);
    if (!isNaN(ret)) {
      return ret;
    }
  }
  return undefined;
}

export function parseIntFromInput(input: string) {
  if (input != "") {
    let ret = parseInt(input)
    if (!isNaN(ret)) {
      return ret;
    }
  }
  return undefined;
}
