import React from "react";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import Grid from "@mui/material/Grid";
import {useTranslation} from "react-i18next";
import {SystemFormTabProps} from "./types";

export default function AdvancedTab({values, update}: SystemFormTabProps) {

  const {t} = useTranslation()

  return <Paper elevation={3} style={{padding: "20px", marginTop: "20px", backgroundColor: "#f9f9f9"}}>
    <Grid container spacing={2}>
      <Grid size={{xs: 12, sm: 6, md: 4}}>
        <TextField fullWidth type="text" label={t("views.create_system.shortner")}
                   value={values.shortener || ""}
                   onChange={event => update({shortener: event.target.value})}/>
      </Grid>
      <Grid size={{xs: 12, sm: 6, md: 4}}>
        <TextField fullWidth type="text" label={t("views.create_system.deye_serials")}
                   value={values.deyeSunSerialNumbers || ""}
                   onChange={event => update({deyeSunSerialNumbers: event.target.value})}/>
      </Grid>
      <Grid size={{xs: 12, sm: 6, md: 4}}>
        <FormControlLabel
          control={<Switch checked={values.calculateCombinedValuesAfterwards} onChange={() => {
            update({calculateCombinedValuesAfterwards: !values.calculateCombinedValuesAfterwards})
          }}/>}
          label={t("views.create_system.calculate_afterwards")}
        />
      </Grid>
    </Grid>
  </Paper>
}
