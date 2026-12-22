import React from "react";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import SunnyIcon from "@mui/icons-material/Sunny";
import BatteryStdIcon from "@mui/icons-material/BatteryStd";
import {useTranslation} from "react-i18next";
import {SolarSystemType} from "../../api/SolarSystemAPI";
import SectionHeading from "./SectionHeading";
import FormSection from "./FormSection";
import NumberField from "../NumberField";
import FormSwitch from "./FormSwitch";
import {SystemFormTabProps, isBatteryType} from "./types";

export default function HardwareTab({values, update}: SystemFormTabProps) {

  const {t} = useTranslation()
  const {systemType} = values

  return <FormSection>
    <Stack spacing={3}>
      {systemType != SolarSystemType.VERY_SIMPLE && <div>
        <SectionHeading icon={<SunnyIcon/>}>{t("views.create_system.panels")}</SectionHeading>
        <Grid container spacing={2} sx={{mt: 1}}>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <NumberField label={t("views.create_system.max_solar_voltage")} placeholder="45"
                         value={values.maxSolarVoltage}
                         onChange={(v) => update({maxSolarVoltage: v})}/>
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <NumberField label={t("views.create_system.max_installed_solar_power")} placeholder="5000" adornment="W"
                         value={values.maxInstalledSolarPower}
                         onChange={(v) => update({maxInstalledSolarPower: v})}/>
          </Grid>
        </Grid>
      </div>}

      {isBatteryType(systemType) && <div>
        <SectionHeading icon={<BatteryStdIcon/>}>{t("views.create_system.battery")}</SectionHeading>
        <Grid container spacing={2} sx={{mt: 1}}>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <NumberField label={t("system_common.battery_voltage")} placeholder="12"
                         value={values.batteryVoltage}
                         onChange={(v) => update({batteryVoltage: v})}/>
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <NumberField label={t("views.create_system.battery_capacity")} placeholder="10" adornment="kWh"
                         value={values.batteryCapacity}
                         onChange={(v) => update({batteryCapacity: v})}/>
          </Grid>
        </Grid>
      </div>}

      <div>
        <SectionHeading>{t("views.create_system.more")}</SectionHeading>
        <Grid container spacing={2} sx={{mt: 1}}>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <FormSwitch label={t("views.create_system.temperature")} checked={values.hasTemperature}
                        onChange={(v) => update({hasTemperature: v})}/>
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <NumberField label={t("views.create_system.max_inverter_output_power")} placeholder="5000" adornment="W"
                         value={values.maxInverterOutputPower}
                         onChange={(v) => update({maxInverterOutputPower: v})}/>
          </Grid>
        </Grid>
      </div>
    </Stack>
  </FormSection>
}
