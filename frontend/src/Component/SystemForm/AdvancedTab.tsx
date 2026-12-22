import React from "react";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import {useTranslation} from "react-i18next";
import FormSection from "./FormSection";
import FormSwitch from "./FormSwitch";
import {SystemFormTabProps} from "./types";

export default function AdvancedTab({values, update}: SystemFormTabProps) {

  const {t} = useTranslation()

  return <FormSection>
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
        <FormSwitch label={t("views.create_system.calculate_afterwards")} checked={values.calculateCombinedValuesAfterwards}
                    onChange={(v) => update({calculateCombinedValuesAfterwards: v})}/>
      </Grid>
    </Grid>
  </FormSection>
}
