import React from "react";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import SunnyIcon from "@mui/icons-material/Sunny";
import BatteryStdIcon from "@mui/icons-material/BatteryStd";
import {useTranslation} from "react-i18next";
import {SolarSystemType} from "../../api/SolarSystemAPI";
import SectionHeading from "./SectionHeading";
import {SystemFormTabProps, isBatteryType, parseFloatFromInput} from "./types";

export default function HardwareTab({values, update}: SystemFormTabProps) {

  const {t} = useTranslation()
  const {systemType} = values

  return <Paper elevation={3} style={{padding: "20px", marginTop: "20px", backgroundColor: "#f9f9f9"}}>
    <Stack spacing={3}>
      {systemType != SolarSystemType.VERY_SIMPLE && <div>
        <SectionHeading icon={<SunnyIcon/>}>{t("views.create_system.panels")}</SectionHeading>
        <Grid container spacing={2} sx={{mt: 1}}>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <TextField fullWidth type={"number"} label={t("views.create_system.max_solar_voltage")}
                       variant="outlined" placeholder="45"
                       value={values.maxSolarVoltage ? values.maxSolarVoltage : ""}
                       onChange={(event) => {
                         update({maxSolarVoltage: parseFloatFromInput(event.target.value)})
                       }}/>
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <TextField fullWidth type={"number"} label={t("views.create_system.max_installed_solar_power")}
                       variant="outlined" placeholder="5000"
                       value={values.maxInstalledSolarPower ? values.maxInstalledSolarPower : ""}
                       onChange={(event) => {
                         update({maxInstalledSolarPower: parseFloatFromInput(event.target.value)})
                       }}
                       slotProps={{
                         input: {
                           endAdornment: <InputAdornment position="end">W</InputAdornment>
                         }
                       }}/>
          </Grid>
        </Grid>
      </div>}

      {isBatteryType(systemType) && <div>
        <SectionHeading icon={<BatteryStdIcon/>}>{t("views.create_system.battery")}</SectionHeading>
        <Grid container spacing={2} sx={{mt: 1}}>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <TextField fullWidth label={t("system_common.battery_voltage")} variant="outlined"
                       placeholder="12" type={"number"} value={values.batteryVoltage ? values.batteryVoltage : ""}
                       onChange={(event) => {
                         update({batteryVoltage: parseFloatFromInput(event.target.value)})
                       }}/>
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <TextField
              fullWidth
              label={t("views.create_system.battery_capacity")}
              variant="outlined"
              placeholder="10"
              type={"number"}
              value={values.batteryCapacity ? values.batteryCapacity : ""}
              onChange={(event) => {
                update({batteryCapacity: parseFloatFromInput(event.target.value)})
              }}
              slotProps={{
                input: {
                  endAdornment: <InputAdornment position="end">kWh</InputAdornment>
                }
              }}
            />
          </Grid>
        </Grid>
      </div>}

      <div>
        <SectionHeading>{t("views.create_system.more")}</SectionHeading>
        <Grid container spacing={2} sx={{mt: 1}}>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <FormControlLabel
              control={<Switch checked={values.hasTemperature} onChange={() => {
                update({hasTemperature: !values.hasTemperature})
              }}/>}
              label={t("views.create_system.temperature")}
            />
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <TextField fullWidth type={"number"}
                       label={t("views.create_system.max_inverter_output_power")}
                       variant="outlined" placeholder="5000"
                       value={values.maxInverterOutputPower ? values.maxInverterOutputPower : ""}
                       onChange={(event) => {
                         update({maxInverterOutputPower: parseFloatFromInput(event.target.value)})
                       }}
                       slotProps={{
                         input: {
                           endAdornment: <InputAdornment position="end">W</InputAdornment>
                         }
                       }}/>
          </Grid>
        </Grid>
      </div>
    </Stack>
  </Paper>
}
