export interface FilterPreset {
  key: string
  labelKey: string
  totalFilter: string[]
  graphFilter: string[]
}

export const FILTER_PRESETS: FilterPreset[] = [
  {
    key: "zendure",
    labelKey: "views.create_system.preset_zendure",
    totalFilter: [],
    graphFilter: [
      "INPUT_FREQUENCY", "OUTPUT_WATT_DC", "OUTPUT_AMPERE_DC", "BATTERY_AMPERE",
      "INPUT_VOLTAGE_DC", "INPUT_VOLTAGE_AC", "OUTPUT_VOLTAGE_AC", "GRID_FREQUENCY",
      "GRID_AMPERE", "OUTPUT_VOLTAGE_DC", "INPUT_AMPERE_DC", "INPUT_WATT_AC",
      "OUTPUT_AMPERE_AC", "GRID_VOLTAGE", "INPUT_AMPERE_AC", "OUTPUT_FREQUENCY"
    ]
  },
  {
    key: "shelly_zendure",
    labelKey: "views.create_system.preset_shelly_zendure",
    totalFilter: [
      "CalcByDevicesGridFeedInKWHPrice",
      "CalcByDevicesGridConsumedKWH",
      "CalcByDevicesGridFeedInKWH",
      "GridConsumedKWH",
      "GridFeedInKWHPrice",
      "GridConsumedKWHPrice",
      "GridFeedInKWH",
      "CalcByDevicesGridConsumedKWHPrice"
    ],
    graphFilter: [
      "INPUT_VOLTAGE_DC", "INPUT_FREQUENCY", "OUTPUT_FREQUENCY", "BATTERY_AMPERE",
      "OUTPUT_AMPERE_DC", "OUTPUT_WATT_AC", "INPUT_AMPERE_DC", "INPUT_VOLTAGE_AC",
      "OUTPUT_AMPERE_AC", "OUTPUT_VOLTAGE_DC", "OUTPUT_VOLTAGE_AC", "OUTPUT_WATT_DC",
      "INPUT_AMPERE_AC"
    ]
  }
]
