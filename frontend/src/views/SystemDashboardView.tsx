import React, {useCallback, useEffect, useRef, useState} from "react";
import {BooleanStatus, getSystemInfo, SolarSystemDTO, SolarSystemType} from "../api/SolarSystemAPI";
import {useLocation, useNavigate, useParams, useSearchParams} from "react-router-dom";
import BatteryAccordion from "../Component/Accordions/BatteryAccordion";
import GridAccordion from "../Component/Accordions/GridAccordion";
import StatisticsAccordion from "../Component/Accordions/StatisticsAccordion"
import {fetchLastFiveMinutes, getAllGraphData, GraphDataDTO, DeviceGraphDataObject, GraphDataSample} from "../api/GraphAPI";
import TimeAndDateSelector, {generateTimeDuration, TimeAndDuration} from "../Component/time/TimeAndDateSelector";
import InputAccordion from "../Component/Accordions/InputAccordion";
import OutputAccordion from "../Component/Accordions/OutputAccordion";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import {getGraphColourByIndex} from "../Component/utils/GraphUtils";
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VpnKeyOutlinedIcon from '@mui/icons-material/VpnKeyOutlined';
import Tooltip from "@mui/material/Tooltip";
import SystemSpecsModal from "../Component/modal/SystemSpecsModal";
import DevicesCheckBoxComponentFilters from "../Component/DevicesCheckBoxComponentFilters";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SetStatusList from "../Component/SetStatusList";
import ContinuousUpdateWrapper from "../Component/ContinuousUpdateWrapper";
import moment from "moment";
import MoreAccordion from "../Component/Accordions/MoreAccordion";
import TotalDataAccordion from "../Component/Accordions/TotalDataAccordion";
import TotalValuesAccordion from "../Component/Accordions/TotalValuesAccordion";
import {useTranslation} from "react-i18next";
import {toast} from "react-toastify";
import {activateShareAccess} from "../api/shareAccess";

const UNLOCK_COOLDOWN_MS = 2000;

export default function DetailDashboardComponent(){

  const { t } = useTranslation()

  const params = useParams()

  const [searchParams] = useSearchParams();

  const durations = ["5m","10m","30m","1h","3h","6h","12h","24h"]

  const durationPara = searchParams.get("duration")
  let initDuration = (durationPara && durations.includes(durationPara)) ? durationPara:"3h"
  let dateParam = searchParams.get("date")
  let initDate = null;
  if(dateParam){
    var d = moment(parseInt(dateParam))
    if(!isNaN(d.valueOf())){
      initDate = d
    }
  }

  const [graphData, setGraphData] = useState<DeviceGraphDataObject>()
  const refGraphData = useRef<DeviceGraphDataObject>()
  const [data, setData] = useState<SolarSystemDTO>()
  const initialTimeRange = generateTimeDuration(initDuration,initDate?initDate:moment())
  const refTimeRange = useRef({autoUpdate:true,time:initialTimeRange})
  const [timeRange,setTimeRange] = useState({autoUpdate:true,time:initialTimeRange})
  const [_minBV,setMinBV] = useState<number>()
  const [_maxBV,setMaxBV] = useState<number>()
  const [checkedDeviceIds,setCheckedDeviceIds] = useState(new Set<string>())
  const [specsModalOpen, setSpecsModalOpen] = useState(false)
  const [checkedInputDCIds,setCheckedInputDCIds] = useState(new Set<string>())
  const [checkedInputACIds,setCheckedInputACIds] = useState(new Set<string>())
  const [checkedOutputDCIds,setCheckedOutputDCIds] = useState(new Set<string>())
  const [checkedOutputACIds,setCheckedOutputACIds] = useState(new Set<string>())
  const [colorsByName,setColorsByName] = useState(new Map<string,string>())
  const [checkedBatteryIds,setCheckedBatteryIds] = useState(new Set<string>())
  const [checkedGridIds,setCheckedGridIds] = useState(new Set<string>())
  const [showCombined,setShowCombined] = useState(true)
  const [booleanStatus, setBooleanStatus] = useState<BooleanStatus[]>([])
  const [statusLoading, setStatusLoading] = useState(false)

  const [viewNamings, setViewNamings] = useState({})
  const [loadError, setLoadError] = useState(false)
  const [loadTick, setLoadTick] = useState(0)
  const [unlockOpen, setUnlockOpen] = useState(false)
  const [unlockPassword, setUnlockPassword] = useState("")
  const [unlockBusy, setUnlockBusy] = useState(false)
  const [unlockCooldown, setUnlockCooldown] = useState(false)
  const [showUnlockPassword, setShowUnlockPassword] = useState(false)
  const cooldownTimer = useRef<ReturnType<typeof setTimeout>>()

  const saveGetColorByName = (name:string)=>{
    let res = colorsByName.get(name);
    if(!res){
      return "black"
    }
    return res;
  }

  const upateViewNamings = useCallback((dto: SolarSystemDTO)=>{
    let res : {[key: string]: string} = {}

    for (const [key, value] of Object.entries(dto.namings.devices)) {
      res["InputWattDC-d-"+key] = "InputWattDC "+value;
      res["InputWattAC-d-"+key] = "InputWattAC "+value;
      res["InputVoltageDC-d-"+key] = "InputVoltageDC "+value;
      res["InputAmpereDC-d-"+key] = "InputAmpereDC "+value;
      res["InputVoltageAC-d-"+key] = "InputVoltageAC "+value;
      res["InputFrequency-d-"+key] = "InputFrequency "+value;

      res["OutputWattAC-d-"+key] = "OutputWattAC "+value;
      res["OutputVoltageDC-d-"+key] = "OutputVoltageDC "+value;
      res["OutputAmpereDC-d-"+key] = "OutputAmpereDC "+value;
      res["OutputVoltageAC-d-"+key] = "OutputVoltageAC "+value;
      res["OutputAmpereAC-d-"+key] = "OutputAmpereAC "+value;
      res["OutputFrequency-d-"+key] = "OutputFrequency "+value;

      res["BatteryWatt-d-"+key] = "BatteryWatt "+value;
      res["BatteryVoltage-d-"+key] = "BatteryVoltage "+value;
      res["BatteryAmpere-d-"+key] = "BatteryAmpere "+value;
    }
    for (const [key, value] of Object.entries(dto.namings.inputsDC)) {
      res["Watt-i-"+key] = "Watt "+value;
      res["Voltage-i-"+key] = "Voltage "+value;
      res["Ampere-i-"+key] = "Ampere "+value;
    }
    for (const [key, value] of Object.entries(dto.namings.inputsAC)) {
      res["Watt-j-"+key] = "Watt "+value;
      res["Voltage-j-"+key] = "Voltage "+value;
      res["Ampere-j-"+key] = "Ampere "+value;
      res["Frequency-j-"+key] = "Frequency "+value;
    }

    for (const [key, value] of Object.entries(dto.namings.outputsDC)) {
      res["Watt-o-"+key] = "Watt "+value;
      res["Voltage-o-"+key] = "Voltage "+value;
      res["Ampere-o-"+key] = "Ampere "+value;
    }
    for (const [key, value] of Object.entries(dto.namings.outputsAC)) {
      res["Watt-c-"+key] = "Watt "+value;
      res["Voltage-c-"+key] = "Voltage "+value;
      res["Ampere-c-"+key] = "Ampere "+value;
      res["Frequency-c-"+key] = "Frequency "+value;
    }

    for (const [key, value] of Object.entries(dto.namings.batteries)) {
      res["Watt-b-"+key] = "Watt "+value;
      res["Voltage-b-"+key] = "Voltage "+value;
      res["Ampere-b-"+key] = "Ampere "+value;
    }

    for (const [key, value] of Object.entries(dto.namings.grids)) {
      res["Watt-g-"+key] = "Watt "+value;
      res["Voltage-g-"+key] = "Voltage "+value;
      res["Ampere-g-"+key] = "Ampere "+value;
    }

    setViewNamings(res)
  },[])

  const navigate = useNavigate()
  const location = useLocation()

  const internUpdateTimeRange = async (newTimeRange: TimeAndDuration, autoUpdate: boolean, forceReload?: boolean) => {
    if (!data) {
      return false;
    }
    navigate({
      pathname: location.pathname,
      search: "?duration=" + newTimeRange.durationString + (!autoUpdate ? "&date=" + newTimeRange.end.valueOf() : ""),
    }, {replace: true})
    let fullFetch = forceReload || autoUpdate == false || (refTimeRange.current.autoUpdate == false && autoUpdate == true) || newTimeRange.duration != refTimeRange.current.time.duration
    refTimeRange.current = {autoUpdate: autoUpdate, time: newTimeRange}
    setTimeRange(refTimeRange.current)
    if (fullFetch) {
      return await fetchFullGraphData(data.id,newTimeRange)
    } else {
      return await continuousUpdateDataCallback(data.id,newTimeRange)
    }
  }

  const updateColors = useCallback((data:DeviceGraphDataObject)=>{
    //let colors = {main:[],devices:[],inputs:[],outputs:[],batteries:[]}
    let colors = new Map<string,string>()

    let i = 1;
    //colors.main.push(getGraphColourByIndex(i++))
    for (let devicesKey in data.devices) {
      //colors.devices.push(getGraphColourByIndex(i++))
      colors.set("d-"+devicesKey,getGraphColourByIndex(i++))
    }
    for (let devicesKey in data.devices) {
      for (let id of data.devices[devicesKey].inputDCIds) {
        //colors.inputs.push(getGraphColourByIndex(i++))
        colors.set("i-"+devicesKey+"-"+id,getGraphColourByIndex(i++))
      }
      for (let id of data.devices[devicesKey].inputACIds) {
        //colors.inputs.push(getGraphColourByIndex(i++))
        colors.set("j-"+devicesKey+"-"+id,getGraphColourByIndex(i++))
      }
      for (let id of data.devices[devicesKey].outputDCIds) {
        //colors.outputs.push(getGraphColourByIndex(i++))
        colors.set("o-"+devicesKey+"-"+id,getGraphColourByIndex(i++))
      }
      for (let id of data.devices[devicesKey].outputACIds) {
        //colors.outputs.push(getGraphColourByIndex(i++))
        colors.set("c-"+devicesKey+"-"+id,getGraphColourByIndex(i++))
      }
      for (let id of data.devices[devicesKey].batteryIds) {
        //colors.batteries.push(getGraphColourByIndex(i++))
        colors.set("b-"+devicesKey+"-"+id,getGraphColourByIndex(i++))
      }
      for (let id of data.devices[devicesKey].gridIds) {
        colors.set("g-"+devicesKey+"-"+id,getGraphColourByIndex(i++))
      }
    }
    setColorsByName(colors)
  },[])

  const continuousUpdateDataCallback = async (systemId: string,tr:TimeAndDuration) => {

    let res: GraphDataDTO;

    try {
      res = await fetchLastFiveMinutes(systemId, tr.duration)
    }catch (_ex){
      return false;
    }

    let newData: GraphDataSample[] = []
    let firstNewSampleDate: number =  res.data.length > 0 ? res.data[0].time : moment().valueOf();

    refGraphData.current?.data.forEach(d => {
      if (d.time >= tr.start.valueOf() && d.time < firstNewSampleDate) {
        newData.push(d)
      }
    })
    res.data.forEach(d => {
      newData.push(d)
    })

    //todo check if something changed on devices

    let devs = res.devices || [];

    if (refGraphData.current) {
      for (let devicesKey in refGraphData.current.devices) {
        if (devicesKey in devs) {
          devs[devicesKey].batteryIds = Array.from(new Set(res.devices[devicesKey].batteryIds.concat(refGraphData.current.devices[devicesKey].batteryIds)))
          devs[devicesKey].inputDCIds = Array.from(new Set(res.devices[devicesKey].inputDCIds.concat(refGraphData.current.devices[devicesKey].inputDCIds)))
          devs[devicesKey].inputACIds = Array.from(new Set(res.devices[devicesKey].inputACIds.concat(refGraphData.current.devices[devicesKey].inputACIds)))
          devs[devicesKey].outputDCIds = Array.from(new Set(res.devices[devicesKey].outputDCIds.concat(refGraphData.current.devices[devicesKey].outputDCIds)))
          devs[devicesKey].outputACIds = Array.from(new Set(res.devices[devicesKey].outputACIds.concat(refGraphData.current.devices[devicesKey].outputACIds)))
          devs[devicesKey].gridIds = Array.from(new Set(res.devices[devicesKey].gridIds.concat(refGraphData.current.devices[devicesKey].gridIds)))
        } else {
          devs[devicesKey] = refGraphData.current.devices[devicesKey]
        }
      }
    }
    const newGraphData: DeviceGraphDataObject = {data: newData, devices: devs, totalData: res.totalData, currentValues: res.currentValues, isOnline: res.isOnline}
    refGraphData.current = newGraphData
    setGraphData(newGraphData)
    updateColors(newGraphData)
    return true;
  }

  const fetchFullGraphData = useCallback(async (systemId: string,tr:TimeAndDuration) => {
    let r : GraphDataDTO;
    try {
      r = await getAllGraphData(systemId, tr.start.valueOf(), tr.end.valueOf())
    }catch(e){
      console.error(e)
      return false;
    }
    const newGraphData: DeviceGraphDataObject = {data: r.data, devices: r.devices || [], totalData: r.totalData, currentValues: r.currentValues, isOnline: r.isOnline}
    refGraphData.current = newGraphData
    setGraphData(newGraphData)
    updateColors(newGraphData)
    return true;
  },[setGraphData, updateColors])

  const handleUnlock = async () => {
    if (!params.id || !unlockPassword || unlockBusy || unlockCooldown) return;
    setUnlockBusy(true);
    setUnlockOpen(false);
    try {
      const res = await activateShareAccess(params.id, unlockPassword);
      if (res.ok) {
        setLoadError(false);
        setLoadTick(x => x + 1);
      } else {
        toast.error(t("views.dashboard.unlock_invalid"));
        setUnlockCooldown(true);
        cooldownTimer.current = setTimeout(() => setUnlockCooldown(false), UNLOCK_COOLDOWN_MS);
      }
    } finally {
      setUnlockBusy(false);
    }
  };

  useEffect(() => () => clearTimeout(cooldownTimer.current), []);

  useEffect(() => {
    if(params.id){
      getSystemInfo(""+params.id, true).then((res) => {
        if(res.viewData.batteryVoltage){
          if(res.viewData.batteryVoltage<20){
            setMinBV(res.viewData.batteryVoltage-2)
            setMaxBV(res.viewData.batteryVoltage+2)
          }else if(res.viewData.batteryVoltage<40){
            setMinBV(res.viewData.batteryVoltage-4)
            setMaxBV(res.viewData.batteryVoltage+4)
          }else if(res.viewData.batteryVoltage<60){
            setMinBV(res.viewData.batteryVoltage-6)
            setMaxBV(res.viewData.batteryVoltage+6)
          }else if(res.viewData.batteryVoltage<80){
            setMinBV(res.viewData.batteryVoltage-8)
            setMaxBV(res.viewData.batteryVoltage+8)
          }
        }
        setData(res)
        upateViewNamings(res);
        if(res?.status?.booleans){
          setBooleanStatus(res.status.booleans)
        }
        fetchFullGraphData(res.id,refTimeRange.current.time)
      }).catch(() => {
        setLoadError(true)
      })
      }
    },[params.id, loadTick, fetchFullGraphData, upateViewNamings])

  return <div>
    {data ? <>
      <ContinuousUpdateWrapper fullReloadCallback={()=>internUpdateTimeRange(generateTimeDuration(refTimeRange.current.time.durationString,moment()),true,true)}
        active={timeRange.autoUpdate} updateCallback={()=>internUpdateTimeRange(generateTimeDuration(refTimeRange.current.time.durationString,moment()),true,false)}
         fetchTimout={1000 * 60} fullReloadTimeout={1000 * 60 * 3.5}/>
      {graphData ? <div style={{display:"flex", justifyContent:"center"}}>
        <div style={{display:"flex",flexDirection:"column"}}>
        <h2>{t("common.system")+": "+(data.name || data.viewName)}{data.status &&
          <Button style={{marginLeft:"5px", marginTop: "auto", marginBottom: "auto"}} variant="contained" onClick={() => {
            navigate('/edit/System/'+data.id)
          }}>{t("views.dashboard.edit_system")}</Button>
        }
        {data.publicFlagOnlyProduction &&
          <Tooltip title={t("views.dashboard.unlock_more_access")}>
            <IconButton style={{marginLeft:"10px"}} color="warning" onClick={() => {
              setUnlockPassword("")
              setUnlockOpen(true)
            }}>
              <VpnKeyOutlinedIcon/>
            </IconButton>
          </Tooltip>
        }
        </h2>
        {data.description && (
          <div
            style={{
              marginTop: '0.5rem',
              marginBottom: '1rem',
              color: '#666',
              fontSize: '0.95rem'
            }}
            dangerouslySetInnerHTML={{ __html: data.description }}
          />
        )}
        <div style={{display:"flex",flexDirection:"row", flexWrap:"wrap"}}>
          <div style={{marginTop:"auto",marginBottom:"auto",marginRight:"10px", marginLeft:"20px"}}>
            <div style={{margin:"10px"}}>
              {t("common.timezone")}: {data.timezone}
            </div>
          </div>
          <div style={{marginTop:"auto",marginBottom:"auto",marginRight:"10px", marginLeft:"20px"}}>
            <IconButton
              size="medium"
              onClick={() => setSpecsModalOpen(true)}
              title={t("views.dashboard.system_specs")}
            >
              <InfoOutlinedIcon fontSize="large" />
            </IconButton>
          </div>
          <TimeAndDateSelector timezone={data.timezone} onChange={(tr,nowButton)=>internUpdateTimeRange(tr.time,tr.autoUpdate,nowButton)} timeRange={timeRange} timeRanges={durations}/>
        </div>
        <div style={{maxWidth:"1490px",padding: "10px"}}>
          <DevicesCheckBoxComponentFilters namings={data.namings} devices={graphData.devices} showCombined={showCombined} setShowCombined={setShowCombined} getDeviceColour={saveGetColorByName}
                                           checkedDeviceIds={checkedDeviceIds} checkedInputDCIds={checkedInputDCIds} checkedInputACIds={checkedInputACIds}
                                           checkedOutputDCIds={checkedOutputDCIds} checkedOutputACIds={checkedOutputACIds} checkedBatteryIds={checkedBatteryIds} checkedGridIds={checkedGridIds}
                                           setCheckedDeviceIds={setCheckedDeviceIds} setCheckedInputDCIds={setCheckedInputDCIds} setCheckedInputACIds={setCheckedInputACIds}
                                           setCheckedOutputDCIds={setCheckedOutputDCIds} setCheckedOutputACIds={setCheckedOutputACIds} setCheckedBatteryIds={setCheckedBatteryIds} setCheckedGridIds={setCheckedGridIds}/>
        </div>
        <div style={{margin:"auto"}}>
          {<div className={"detailDashboard"}>
            {data.status?.booleans?.length > 0 &&
              <Accordion defaultExpanded={false} style={{backgroundColor:"lightsteelblue",marginBottom:"5px"}} className={"DetailAccordion"}>
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon/>}
                  aria-controls="panel1a-content"
                  id="panel1a-header"
                >
                  <Typography>{t("common.status")}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <SetStatusList horizontal booleanStatus={booleanStatus} internalSetBooleanStatus={setBooleanStatus} loading={statusLoading} setLoading={setStatusLoading} systemId={data.id}/>
                </AccordionDetails>
              </Accordion>
            }
            <TotalDataAccordion solarSystem={data} graphData={graphData}/>
            <TotalValuesAccordion solarSystem={data} graphData={graphData}/>
            <InputAccordion graphFilter={data.viewData.graphFilter} defaultDuration={data.viewData.defaultDelay} namings={viewNamings} inputDCIds={checkedInputDCIds} inputACIds={checkedInputACIds} deviceIds={checkedDeviceIds} timezone={data.timezone} getDeviceColour={saveGetColorByName} showCombined={showCombined} maxSolarVoltage={data.viewData.maxSolarVoltage} timeRange={timeRange.time} graphData={graphData} publicFlagOnlyProduction={data.publicFlagOnlyProduction}/>
            {!data.publicFlagOnlyProduction && (data.type == SolarSystemType.SELFMADE || data.type == SolarSystemType.GRID_BATTERY) &&
              <BatteryAccordion graphFilter={data.viewData.graphFilter} defaultDuration={data.viewData.defaultDelay}  namings={viewNamings} batteryIds={checkedBatteryIds} deviceIds={checkedDeviceIds} timezone={data.timezone} getDeviceColour={saveGetColorByName} showCombined={showCombined} timeRange={timeRange.time} graphData={graphData}/>
            }
            {!data.publicFlagOnlyProduction && (data.type == SolarSystemType.GRID || data.type == SolarSystemType.GRID_BATTERY) && data.viewData.showGridInfo === true &&
              <GridAccordion graphFilter={data.viewData.graphFilter} defaultDuration={data.viewData.defaultDelay} namings={viewNamings} timezone={data.timezone} timeRange={timeRange.time} graphData={graphData} deviceIds={checkedDeviceIds} gridIds={checkedGridIds} showCombined={showCombined} getDeviceColour={saveGetColorByName}/>
            }
            {!data.publicFlagOnlyProduction &&
              <OutputAccordion graphFilter={data.viewData.graphFilter} defaultDuration={data.viewData.defaultDelay} namings={viewNamings} outputACIds={checkedOutputACIds} outputDCIds={checkedOutputDCIds} deviceIds={checkedDeviceIds} timezone={data.timezone} getDeviceColour={saveGetColorByName} showCombined={showCombined} timeRange={timeRange.time} graphData={graphData}/>
            }
            {/*TODO later add more conditions*/}
            {data.viewData.hasTemperature === true &&
              <MoreAccordion graphFilter={data.viewData.graphFilter} defaultDuration={data.viewData.defaultDelay} namings={viewNamings} deviceIds={checkedDeviceIds} timezone={data.timezone} getDeviceColour={saveGetColorByName} showCombined={showCombined} timeRange={timeRange.time} graphData={graphData}/>
            }
            <StatisticsAccordion systemInfo={data}/>
          </div>}
        </div>
        </div>
      </div>:<><CircularProgress/> {t("common.loading.graph")}</>}
      <SystemSpecsModal
        open={specsModalOpen}
        onClose={() => setSpecsModalOpen(false)}
        maxInstalledSolarPower={data.maxInstalledSolarPower}
        maxInverterOutputPower={data.maxInverterOutputPower}
        batteryCapacity={data.batteryCapacity}
        electricityPrice={data.electricityPrice}
        electricityPriceFeedIn={data.electricityPriceFeedIn}
        tags={data.tags}
        buildingDate={data.buildingDate}
        creationDate={data.creationDate}
        systemType={data.type}
      />
    </>:(loadError ? (
      <div style={{display: "flex", justifyContent: "center", alignItems: "center", height: "60vh"}}>
        <Card sx={{maxWidth: 440, width: "100%"}}>
          <CardContent>
            <Typography variant="h5" gutterBottom>{t("views.dashboard.unlock_title")}</Typography>
            <Typography variant="body1" sx={{mb: 2}}>{t("views.dashboard.unlock_text")}</Typography>
            <TextField
              label={t("views.dashboard.unlock_password_label")}
              value={unlockPassword}
              onChange={(e) => setUnlockPassword(e.target.value)}
              type={showUnlockPassword ? "text" : "password"}
              fullWidth
              margin="normal"
              onKeyDown={(e) => {if (e.key === "Enter") handleUnlock();}}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowUnlockPassword(s => !s)}
                        onMouseDown={(e) => e.preventDefault()}
                        edge="end"
                      >
                        {showUnlockPassword ? <VisibilityOffOutlinedIcon/> : <VisibilityOutlinedIcon/>}
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
            />
            <Button onClick={handleUnlock} disabled={!unlockPassword || unlockBusy || unlockCooldown} variant="contained" fullWidth sx={{mt: 1}}>
              {t("views.dashboard.unlock_submit")}
            </Button>
          </CardContent>
        </Card>
      </div>
    ) : (
      <><CircularProgress/> {t("common.loading.system")}</>
    ))}
      <Dialog open={unlockOpen} onClose={() => setUnlockOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{t("views.dashboard.unlock_full_data")}</DialogTitle>
        <DialogContent>
          <Typography sx={{mb: 2}}>{t("views.dashboard.unlock_text")}</Typography>
          <TextField
            label={t("views.dashboard.unlock_password_label")}
            value={unlockPassword}
            onChange={(e) => setUnlockPassword(e.target.value)}
            type={showUnlockPassword ? "text" : "password"}
            fullWidth
            onKeyDown={(e) => {if (e.key === "Enter") handleUnlock();}}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowUnlockPassword(s => !s)}
                      onMouseDown={(e) => e.preventDefault()}
                      edge="end"
                    >
                      {showUnlockPassword ? <VisibilityOffOutlinedIcon/> : <VisibilityOutlinedIcon/>}
                    </IconButton>
                  </InputAdornment>
                )
              }
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUnlockOpen(false)}>{t("common.cancel")}</Button>
          <Button onClick={handleUnlock} disabled={!unlockPassword || unlockBusy || unlockCooldown} variant="contained">{t("views.dashboard.unlock_submit")}</Button>
        </DialogActions>
      </Dialog>
  </div>
}

