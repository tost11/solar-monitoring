import React, {useState} from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Collapse from "@mui/material/Collapse";
import Divider from "@mui/material/Divider";
import FormControl from "@mui/material/FormControl";
import InputAdornment from "@mui/material/InputAdornment";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  createSystem,
  EditSolarSystemDTO,
  patchSystem,
  SolarSystemPublicMode,
  SolarSystemType,
  updateStatistics
} from "../api/SolarSystemAPI";
import moment from "moment-timezone";
import {toast} from "react-toastify";
import MyTimezonePicker from "../Component/time/MyTimezonePicker";
import {useNavigate} from "react-router-dom";
import NamingsManager from "../Component/NamingsManager";
import SolarSystemTypeSelect from "../Component/SolarSystemTypeSelect";
import {useTranslation} from "react-i18next";
import DeleteSystemModal from "../Component/modal/DeleteSystemModal";
import TokenSelectionModal from "../Component/TokenSelectionModal";
import TotalFilterList from "../Component/TotalFilterList";
import GraphFilterList from "../Component/GraphFilterList";

// Helper to convert empty strings to undefined for backend
const nOF = (value: string | number | null | undefined): string | number | undefined => {
  if (value === "" || value === null) return undefined;
  return value;
};

const AVAILABLE_GRAPH_FILTERS = [
  "INPUT_WATT_DC", "INPUT_WATT_AC", "INPUT_WATT_COMBINED", "INPUT_VOLTAGE_DC", "INPUT_VOLTAGE_AC",
  "INPUT_AMPERE_DC", "INPUT_AMPERE_AC", "INPUT_FREQUENCY",
  "OUTPUT_WATT_DC", "OUTPUT_WATT_AC", "OUTPUT_WATT_COMBINED", "OUTPUT_VOLTAGE_DC", "OUTPUT_VOLTAGE_AC",
  "OUTPUT_AMPERE_DC", "OUTPUT_AMPERE_AC", "OUTPUT_FREQUENCY", "OUTPUT_TOTAL_CONSUMPTION",
  "BATTERY_WATT", "BATTERY_VOLTAGE", "BATTERY_AMPERE", "BATTERY_SOC",
  "GRID_WATT", "GRID_VOLTAGE", "GRID_AMPERE", "GRID_FREQUENCY",
  "MORE_TEMPERATURE"
];

const DEFAULT_GRAPH_FILTERS = [
  "INPUT_WATT_AC", "INPUT_VOLTAGE_AC", "INPUT_AMPERE_AC", "INPUT_FREQUENCY",
  "OUTPUT_WATT_DC", "OUTPUT_VOLTAGE_DC", "OUTPUT_AMPERE_DC",
  "INPUT_AMPERE_DC", "OUTPUT_AMPERE_AC", "BATTERY_AMPERE", "GRID_AMPERE"
];

interface editSystemProps {
  data?: EditSolarSystemDTO
}

export default function CreateSystemView({data}: editSystemProps) {

  const { t } = useTranslation()

  const [isLoading,setIsLoading] = useState(false)

  const [systemName, setSystemName] = useState(
    data?.systemInformations?.name || ""
  )
  const [shortener, setShortener] = useState(data?.shortener || "")
  const [systemType, setSystemType] = useState(data?.type || SolarSystemType.SELFMADE)
  const [publicName, setPublicName] = useState(data?.systemInformations?.publicName || "")
  const [description, setDescription] = useState(data?.systemInformations?.description || "")
  const [buildingDate, setBuildingDate] = useState(
    data?.systemInformations?.buildingDate ? moment(data.systemInformations.buildingDate) : undefined
  )
  const [batteryCapacity, setBatteryCapacity] = useState(data?.systemInformations?.batteryCapacity)
  const [electricityPrice, setElectricityPrice] = useState(data?.systemInformations?.electricityPrice)
  const [electricityPriceFeedIn, setElectricityPriceFeedIn] = useState(data?.systemInformations?.electricityPriceFeedIn)
  const [maxInstalledSolarPower, setMaxInstalledSolarPower] = useState(data?.systemInformations?.maxInstalledSolarPower)
  const [maxInverterOutputPower, setMaxInverterOutputPower] = useState(data?.systemInformations?.maxInverterOutputPower)
  const [calculateCombinedValuesAfterwards, setCalculateCombinedValuesAfterwards] = useState(data?.calculateCombinedValuesAfterwards ?? false)
  const [defaultDelay, setDefaultDelay] = useState(data?.viewData?.defaultDelay)
  const [productionForTotalPricing, setProductionForTotalPricing] = useState(data?.viewData?.productionForTotalPricing ?? false)
  const [totalPricingPublicOverride, setTotalPricingPublicOverride] = useState(data?.viewData?.totalPricingPublicOverride ?? false)
  const [hideTotalConsumption, setHideTotalConsumption] = useState(data?.viewData?.hideTotalConsumption ?? false)
  const [showGridInfo, setShowGridInfo] = useState(data?.viewData?.showGridInfo ?? false)
  const [hasTemperature, setHasTemperature] = useState(data?.viewData?.hasTemperature !== undefined ? data.viewData.hasTemperature : false)
  const [batteryVoltage, setBatteryVoltage] = useState(data?.viewData?.batteryVoltage)
  const [maxSolarVoltage, setMaxSolarVoltage] = useState(data?.viewData?.maxSolarVoltage)
  const [timezone,setTimezone] = useState(data?.timezone || moment.tz.guess())
  const [publicMode,setPublicMode] = useState(data?.publicMode || SolarSystemPublicMode.NONE)
  const [deyeSunSerialNumbers, setDeyeSunSerialNumbers] = useState(data?.deyeSunSerialNumbers || "")
  //<{[key: number]: string}>
  const [namingsDevices, setNamingsDevices] = useState(data?.namings?.devices || {})
  const [namingsInputsDC, setNamingsInputsDC] = useState(data?.namings?.inputsDC || {})
  const [namingsInputsAC, setNamingsInputsAC] = useState(data?.namings?.inputsAC || {})
  const [namingsOutputsDC, setNamingsOutputsDC] = useState(data?.namings?.outputsDC || {})
  const [namingsOutputsAC, setNamingsOutputsAC] = useState(data?.namings?.outputsAC || {})
  const [namingsBatteries, setNamingsBatteries] = useState(data?.namings?.batteries || {})
  const [namingsGrids, setNamingsGrids] = useState(data?.namings?.grids || {})
  const [totalFilter, setTotalFilter] = useState<string[]>(data?.viewData?.totalFilter ? Array.from(data.viewData.totalFilter) : [])
  const [newFilterName, setNewFilterName] = useState<string>("")
  const [availableFiltersExpanded, setAvailableFiltersExpanded] = useState(false)
  const [graphFilter, setGraphFilter] = useState<string[]>(
    data?.viewData?.graphFilter ? Array.from(data.viewData.graphFilter) : DEFAULT_GRAPH_FILTERS
  )

  const [deleteSystemModalOpen, setDeleteSystemModalOpen] = useState(false)
  const [newSystemId, setNewSystemId] = useState<string | null>(null)

  const navigate = useNavigate();

  const isBatteryType = (type:SolarSystemType) => {
    return type == SolarSystemType.SELFMADE || type == SolarSystemType.GRID_BATTERY;
  }

  const parseFloatFromInput = (input:string) => {
    if (input != ""){
      let ret = parseFloat(input);
      if(!isNaN(ret)){
        return ret;
      }
    }
    return undefined;
  }

  const parseIntFromInput = (input:string) => {
    if (input != ""){
      let ret = parseInt(input)
      if(!isNaN(ret)){
        return ret;
      }
    }
    return undefined;
  }


  const incorrectPrice = (price) => {
    return price != null && Number(price) < 0;
  }

  const addTotalFilter = () => {
    if (newFilterName && !totalFilter.includes(newFilterName)) {
      setTotalFilter([...totalFilter, newFilterName]);
      setNewFilterName("");
    }
  };

  const deleteTotalFilter = (filter: string) => {
    setTotalFilter(totalFilter.filter(f => f !== filter));
  };

  const addGraphFilter = (filter: string) => {
    if (filter && !graphFilter.includes(filter)) {
      setGraphFilter([...graphFilter, filter]);
    }
  };

  const deleteGraphFilter = (filter: string) => {
    setGraphFilter(graphFilter.filter(f => f !== filter));
  };

  //TODO split this in some components it is to large
  return <div className={"default-margin"}>
    <h3>{t("views.create_system.gernal_setting")}</h3>
    <div className="defaultFlex">
      <Box>
        <FormControl fullWidth className="Input">
          <InputLabel className="Input">{t("views.create_system.system_type")}</InputLabel>
          <SolarSystemTypeSelect preferredWidth="300px" fontSize="small" selected={systemType} setSelected={setSystemType}/>
        </FormControl>
      </Box>
      <div>
        <TextField className={"Input default-margin"} type="text" label={t("views.create_system.system_name")} value={systemName}
                   onChange={event => setSystemName(event.target.value)}/>
      </div>
      <div>
        <TextField
          className={"Input default-margin"}
          type="text"
          label={t("views.create_system.public_name")}
          value={publicName}
          onChange={event => setPublicName(event.target.value)}
          helperText={t("views.create_system.public_name_help")}
        />
      </div>
      <div>
        <TextField
          className={"Input default-margin"}
          multiline
          rows={4}
          label={t("views.create_system.description")}
          value={description}
          onChange={event => setDescription(event.target.value)}
          helperText={t("views.create_system.description_help")}
          fullWidth
        />
      </div>
      <TextField label={t("common.creation_date")} className={"Input default-margin"} type="date" value={buildingDate ? moment(buildingDate).format("yyyy-MM-DD"):moment(undefined)} onChange={event =>
          setBuildingDate(moment(event.target.value))
      }/>
      <MyTimezonePicker
          value={timezone}
          onChange={setTimezone}
      />
      <Box className="SolarTypeMenuBox">
        <FormControl fullWidth className="Input">
          <InputLabel className="Input">{t("system_common.public_mode")}</InputLabel>
          <Select
            labelId="demo-simple-select-label"
            value={publicMode}
            label={t("system_common.public_mode")}
            onChange={(event)=>{
              setPublicMode(event.target.value as SolarSystemPublicMode)
            }}
          >

            <MenuItem value={"NONE"} sx={{ whiteSpace: 'pre-wrap' }}>
              {t("system_common.public_mode_none")}
            </MenuItem>
            <MenuItem value={"PRODUCTION"} sx={{ whiteSpace: 'pre-wrap' }}>
              {t("system_common.public_mode_producion")}
            </MenuItem>
            <MenuItem value={"ALL"} sx={{ whiteSpace: 'pre-wrap' }}>
              {t("system_common.public_mode_all")}
            </MenuItem>
          </Select>
        </FormControl>
      </Box>
    </div>

    <h3>{t("views.create_system.view_settings")}</h3>
    <div className="defaultFlex">
      {systemType != SolarSystemType.VERY_SIMPLE && systemType != SolarSystemType.SIMPLE && <>
        <Typography>
          <Switch checked={productionForTotalPricing} onChange={() => {
            setProductionForTotalPricing(!productionForTotalPricing)
          }}/>
          {t("views.create_system.total_pricing")}
        </Typography>
        <Typography>
          <Switch checked={hideTotalConsumption} onChange={() => {
            setHideTotalConsumption(!hideTotalConsumption)
          }}/>
          {t("views.create_system.total_consumption")}
        </Typography>
        <Typography>
          <Switch checked={totalPricingPublicOverride} onChange={() => {
            setTotalPricingPublicOverride(!totalPricingPublicOverride)
          }}/>
          {t("views.create_system.total_pricing_override")}
        </Typography>
        {(systemType === SolarSystemType.GRID || systemType === SolarSystemType.GRID_BATTERY) &&
          <Typography>
            <Switch checked={showGridInfo} onChange={() => {
              setShowGridInfo(!showGridInfo)
            }}/>
            {t("views.create_system.show_grid_info")}
          </Typography>
        }
        <TextField className={"Input"} type={"number"} label={t("views.create_system.delay")} min={1}
                   variant="outlined" placeholder="30" value={defaultDelay?defaultDelay:""}  onChange={(event) => {
          setDefaultDelay(parseIntFromInput(event.target.value))
        }}/>
      </>}
    </div>

    {systemType != SolarSystemType.VERY_SIMPLE && <div>
      <h3>{t("views.create_system.panels")}</h3>
      <div >
        <TextField className={"Input"} type={"number"} label={t("views.create_system.max_solar_voltage")}
                   variant="outlined" placeholder="45" value={maxSolarVoltage?maxSolarVoltage:""}  onChange={(event) => {
          setMaxSolarVoltage(parseFloatFromInput(event.target.value))
        }}/>
        <TextField className={"Input"} type={"number"} label={t("views.create_system.max_installed_solar_power")}
                   variant="outlined" placeholder="5000" value={maxInstalledSolarPower?maxInstalledSolarPower:""}  onChange={(event) => {
          setMaxInstalledSolarPower(parseFloatFromInput(event.target.value))
        }}
                   slotProps={{
                     input: {
                       endAdornment: <InputAdornment position="end">W</InputAdornment>
                     }
                   }}/>
      </div>
    </div>}

    {isBatteryType(systemType) && <div>

      <h3>{t("views.create_system.battery")}</h3>
      <div className="defaultFlex">
        <div >
          <TextField className={"Input default-margin"} label={t("system_common.battery_voltage")} variant="outlined"
                     placeholder="12" type={"number"}  value={batteryVoltage?batteryVoltage:""} onChange={(event) => {
            setBatteryVoltage(parseFloatFromInput(event.target.value))
          }}/>
        </div>
        <div>
          <TextField
            className={"Input default-margin"}
            label={t("views.create_system.battery_capacity")}
            variant="outlined"
            placeholder="10"
            type={"number"}
            value={batteryCapacity?batteryCapacity:""}
            onChange={(event) => {
              setBatteryCapacity(parseFloatFromInput(event.target.value))
            }}
            slotProps={{
              input: {
                endAdornment: <InputAdornment position="end">kWh</InputAdornment>
              }
            }}
          />
        </div>
      </div>
    </div>}


    <div>
      <h3>{t("views.create_system.more")}</h3>
      <div className="defaultFlex">
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }} divider={<Divider orientation="vertical" flexItem />}>
          <Typography>
            <Switch checked={hasTemperature} onChange={() => {
              setHasTemperature(!hasTemperature)
            }}/>
            {t("views.create_system.temperature")}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }} divider={<Divider orientation="vertical" flexItem />}>
          <Typography>
            <Switch checked={calculateCombinedValuesAfterwards} onChange={() => {
              setCalculateCombinedValuesAfterwards(!calculateCombinedValuesAfterwards)
            }}/>
            {t("views.create_system.calculate_afterwards")}
          </Typography>
        </Stack>
        <div>
          <TextField className={"Input default-margin"} type="text"  label={t("views.create_system.shortner")} value={shortener || ""}
                     onChange={event => setShortener(event.target.value)}/>
        </div>
        <div>
          <TextField className={"Input default-margin"} label={t("views.create_system.electricity_price")} variant="outlined"
                     type={"number"} value={electricityPrice ?? ""}
                     slotProps={{
                       input: {
                         startAdornment: <InputAdornment position="start">€</InputAdornment>
                       }
                     }}
                     error={incorrectPrice(electricityPrice)}
                     helperText={incorrectPrice(electricityPrice)?t("views.create_system.electricity_price_error"):undefined} onChange={(event) => {
            setElectricityPrice(parseFloatFromInput(event.target.value))
          }}/>
        </div>
        <div>
          <TextField className={"Input default-margin"} label={t("views.create_system.electricity_price_feed_in")} variant="outlined"
                     type={"number"} value={electricityPriceFeedIn ?? ""}
                     slotProps={{
                       input: {
                         startAdornment: <InputAdornment position="start">€</InputAdornment>
                       }
                     }}
                     error={incorrectPrice(electricityPriceFeedIn)}
                     helperText={incorrectPrice(electricityPriceFeedIn)?t("views.create_system.electricity_price_error"):undefined} onChange={(event) => {
            setElectricityPriceFeedIn(parseFloatFromInput(event.target.value))
          }}/>
        </div>
        <div>
          <TextField className={"Input default-margin"} type="text" label={t("views.create_system.deye_serials")} value={deyeSunSerialNumbers || ""}  sx={{width: '400px' }}
                     onChange={event => setDeyeSunSerialNumbers(event.target.value)}/>
        </div>
        <div>
          <TextField className={"Input default-margin"} type={"number"} label={t("views.create_system.max_inverter_output_power")}
                     variant="outlined" placeholder="5000" value={maxInverterOutputPower?maxInverterOutputPower:""}  onChange={(event) => {
            setMaxInverterOutputPower(parseFloatFromInput(event.target.value))
          }}
                     slotProps={{
                       input: {
                         endAdornment: <InputAdornment position="end">W</InputAdornment>
                       }
                     }}/>
        </div>
      </div>
    </div>

    <div>
      <h3>{t("views.create_system.device")}</h3>
      <h4>{t("common.devices")}</h4>
      <NamingsManager setNamings={setNamingsDevices} namings={namingsDevices} doubleId={false}/>
      <h4>{t("common.inputs")+" "+ (systemType === SolarSystemType.SELFMADE ? t("common.dc"):"")}</h4>
      <NamingsManager setNamings={setNamingsInputsDC} namings={namingsInputsDC} doubleId/>
      {systemType === SolarSystemType.SELFMADE &&
        <>
          <h4>{t("common.inputs") + " " + t("common.ac")}</h4>
          <NamingsManager setNamings={setNamingsInputsAC} namings={namingsInputsAC} doubleId/>
        </>
      }
      {systemType === SolarSystemType.SELFMADE &&
        <>
          <h4>{t("common.output") + " " + t("common.dc")}</h4>
          <NamingsManager setNamings={setNamingsOutputsDC} namings={namingsOutputsDC} doubleId/>
        </>
      }
      {systemType !== SolarSystemType.VERY_SIMPLE &&
        <>
          <h4>{t("common.outputs") + " " + (systemType === SolarSystemType.SELFMADE ? t("common.ac"):"")}</h4>
          <NamingsManager setNamings={setNamingsOutputsAC} namings={namingsOutputsAC} doubleId/>
        </>
      }
      {isBatteryType(systemType) &&
        <>
          <h4>{t("common.batteries")}</h4>
          <NamingsManager setNamings={setNamingsBatteries} namings={namingsBatteries} doubleId/>
        </>
      }
      {(systemType === SolarSystemType.GRID || systemType === SolarSystemType.GRID_BATTERY) &&
        <>
          <h4>{t("common.grids")}</h4>
          <NamingsManager setNamings={setNamingsGrids} namings={namingsGrids} doubleId/>
        </>
      }
    </div>

    <Paper elevation={3} style={{padding: "20px", marginTop: "20px", backgroundColor: "#f9f9f9"}}>
      <h3>{t("views.create_system.total_filters")}</h3>
      <h4>{t("views.create_system.total_filters_existing")}</h4>
      <TotalFilterList filters={totalFilter} onDelete={deleteTotalFilter} loading={isLoading}/>
      <h4>{t("views.create_system.total_filters_add")}</h4>
      <div className="defaultFlex">
        <TextField
          className={"Input default-margin"}
          type="text"
          label={t("views.create_system.total_filters_filter_name")}
          value={newFilterName}
          onChange={event => setNewFilterName(event.target.value)}
        />
        <Button
          disabled={!newFilterName || newFilterName.length === 0 || isLoading}
          variant="contained"
          onClick={addTotalFilter}
        >
          {t("views.create_system.total_filters_add_button")}
        </Button>
      </div>
      <div style={{marginTop: "10px", fontSize: "0.9em", color: "gray"}}>
        <Button
          variant="text"
          onClick={() => setAvailableFiltersExpanded(!availableFiltersExpanded)}
          aria-expanded={availableFiltersExpanded}
          aria-controls="available-filters-collapse"
          startIcon={<ExpandMoreIcon style={{transform: availableFiltersExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s'}}/>}
          style={{textTransform: "none", justifyContent: "flex-start"}}
        >
          {t("views.create_system.total_filters_available")}
        </Button>
        <Collapse id="available-filters-collapse" in={availableFiltersExpanded}>
          <div style={{marginLeft: "20px"}}>
            <p>{t("views.create_system.total_filters_help")}</p>
            <ul style={{marginTop: "5px"}}>
              <li>{t("views.create_system.total_filters_produced")}</li>
              <li>{t("views.create_system.total_filters_consumed")}</li>
              <li>{t("views.create_system.total_filters_battery")}</li>
              <li>{t("views.create_system.total_filters_grid_consumed")}</li>
              <li>{t("views.create_system.total_filters_grid_feedin")}</li>
              <li>{t("views.create_system.total_filters_price")}</li>
            </ul>
          </div>
        </Collapse>
      </div>
    </Paper>

    <Paper elevation={3} style={{padding: "20px", marginTop: "20px", marginBottom: "20px", backgroundColor: "#f9f9f9"}}>
      <h3>{t("views.create_system.graph_filters")}</h3>
      <GraphFilterList
        filters={graphFilter}
        onAdd={addGraphFilter}
        onDelete={deleteGraphFilter}
        loading={isLoading}
        availableFilters={AVAILABLE_GRAPH_FILTERS}
      />
    </Paper>

    <div style={{marginTop:"10px"}}>
      <div className="defaultFlex">
        {!data ? <Button variant="contained" onClick={() => {
            setIsLoading(true)
            createSystem({
              viewData:{defaultDelay,hideTotalConsumption,showGridInfo,totalPricingPublicOverride,productionForTotalPricing,hasTemperature,batteryVoltage,maxSolarVoltage,totalFilter,graphFilter},
              calculateCombinedValuesAfterwards,
              deyeSunSerialNumbers: nOF(deyeSunSerialNumbers),
              shortener: nOF(shortener),
              systemInformations: {
                name: systemName,
                publicName: nOF(publicName) as string | undefined,
                description: nOF(description) as string | undefined,
                buildingDate: buildingDate && moment.isMoment(buildingDate) ? buildingDate.tz(timezone).startOf('day').toISOString() : undefined,
                electricityPrice: nOF(electricityPrice) as number | undefined,
                electricityPriceFeedIn: nOF(electricityPriceFeedIn) as number | undefined,
                maxInstalledSolarPower: nOF(maxInstalledSolarPower) as number | undefined,
                maxInverterOutputPower: nOF(maxInverterOutputPower) as number | undefined,
                batteryCapacity: nOF(batteryCapacity) as number | undefined,
              },
              publicMode, timezone, name: systemName, type: systemType, namings:{
                devices: namingsDevices, inputsDC: namingsInputsDC,inputsAC: namingsInputsAC, outputsDC: namingsOutputsDC, outputsAC: namingsOutputsAC, batteries: namingsBatteries, grids: namingsGrids
              }
            }).then((response) => {
              setNewSystemId(response.id!)
              setIsLoading(false)
            }).catch(_error=>{
              setIsLoading(false)
            })}
          }>{t("views.create_system.create")}</Button>:

          <>
            <Button variant="contained" disabled={isLoading} onClick={() => {
              setIsLoading(true)
              patchSystem({
                viewData:{defaultDelay,hideTotalConsumption,showGridInfo,totalPricingPublicOverride,productionForTotalPricing,hasTemperature,batteryVoltage,maxSolarVoltage,totalFilter,graphFilter},
                calculateCombinedValuesAfterwards,
                deyeSunSerialNumbers: nOF(deyeSunSerialNumbers),
                shortener: nOF(shortener),
                systemInformations: {
                  name: systemName,
                  publicName: nOF(publicName) as string | undefined,
                  description: nOF(description) as string | undefined,
                  buildingDate: buildingDate && moment.isMoment(buildingDate) ? buildingDate.tz(timezone).startOf('day').toISOString() : undefined,
                  electricityPrice: nOF(electricityPrice) as number | undefined,
                  electricityPriceFeedIn: nOF(electricityPriceFeedIn) as number | undefined,
                  maxInstalledSolarPower: nOF(maxInstalledSolarPower) as number | undefined,
                  maxInverterOutputPower: nOF(maxInverterOutputPower) as number | undefined,
                  batteryCapacity: nOF(batteryCapacity) as number | undefined,
                },
                publicMode, timezone, name: systemName, type: systemType, id: data.id, namings:{
                  devices: namingsDevices,  inputsDC: namingsInputsDC,inputsAC: namingsInputsAC, outputsDC: namingsOutputsDC, outputsAC: namingsOutputsAC, batteries: namingsBatteries, grids: namingsGrids
                }
              }).then((_response) => {
                toast.success(t("common.saved_succesfull"))
                setIsLoading(false)
              }).catch(_error => {
                setIsLoading(false)
              })
            }
            }>{t("views.create_system.edit")}</Button>
            <Button color={"error"} variant="contained" disabled={isLoading} onClick={() => {
               setDeleteSystemModalOpen(true);
            }
            }>{t("views.create_system.delete")}</Button>
            </>
        }

        {data && <Button variant="contained" onClick={() => {
          navigate('/dd/'+data.id)
        }}>{t("views.create_system.to_dashboard")}</Button>}
        {data && <Button variant="contained" onClick={() => {
          updateStatistics(data.id).then(() => {
            toast.info(t("views.create_system.statistic_update_message"))
          })
        }}>{t("views.create_system.statistic_update")}</Button>}
      </div>
    </div>
    <DeleteSystemModal systemId={data?.id} open={deleteSystemModalOpen} onClose={() => setDeleteSystemModalOpen(false)}/>

    {/* Token Selection Modal - shown after system creation */}
    <TokenSelectionModal
      systemId={newSystemId || ""}
      open={!!newSystemId}
      onDone={() => {
        const id = newSystemId;
        setNewSystemId(null);
        if (id) navigate('/dd/' + id);
      }}
    />
  </div>
}

