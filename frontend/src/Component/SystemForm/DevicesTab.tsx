import React from "react";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import {useTranslation} from "react-i18next";
import {SolarSystemType} from "../../api/SolarSystemAPI";
import NamingsManager from "../NamingsManager";
import {SystemFormTabProps, isBatteryType} from "./types";

export default function DevicesTab({values, update}: SystemFormTabProps) {

  const {t} = useTranslation()
  const {systemType} = values

  return <Paper elevation={3} style={{padding: "20px", marginTop: "20px", backgroundColor: "#f9f9f9"}}>
    <Stack spacing={3}>
      <NamingsManager setNamings={(v) => update({namingsDevices: v})} namings={values.namingsDevices} doubleId={false} label={t("common.devices")}/>

      <NamingsManager setNamings={(v) => update({namingsInputsDC: v})} namings={values.namingsInputsDC} doubleId label={t("common.inputs") + (systemType === SolarSystemType.SELFMADE ? " " + t("common.dc") : "")}/>

      {systemType === SolarSystemType.SELFMADE &&
        <NamingsManager setNamings={(v) => update({namingsInputsAC: v})} namings={values.namingsInputsAC} doubleId label={t("common.inputs") + " " + t("common.ac")}/>
      }
      {systemType === SolarSystemType.SELFMADE &&
        <NamingsManager setNamings={(v) => update({namingsOutputsDC: v})} namings={values.namingsOutputsDC} doubleId label={t("common.output") + " " + t("common.dc")}/>
      }
      {systemType !== SolarSystemType.VERY_SIMPLE &&
        <NamingsManager setNamings={(v) => update({namingsOutputsAC: v})} namings={values.namingsOutputsAC} doubleId label={t("common.outputs") + (systemType === SolarSystemType.SELFMADE ? " " + t("common.ac") : "")}/>
      }
      {isBatteryType(systemType) &&
        <NamingsManager setNamings={(v) => update({namingsBatteries: v})} namings={values.namingsBatteries} doubleId label={t("common.batteries")}/>
      }
      {(systemType === SolarSystemType.GRID || systemType === SolarSystemType.GRID_BATTERY) &&
        <NamingsManager setNamings={(v) => update({namingsGrids: v})} namings={values.namingsGrids} doubleId label={t("common.grids")}/>
      }
    </Stack>
  </Paper>
}
