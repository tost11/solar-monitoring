import React from "react";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import {useTranslation} from "react-i18next";
import {SolarSystemType} from "../../api/SolarSystemAPI";
import SectionHeading from "./SectionHeading";
import {SystemFormTabProps, parseFloatFromInput} from "./types";

export default function PricingTab({values, update}: SystemFormTabProps) {

  const {t} = useTranslation()
  const {systemType} = values

  const incorrectPrice = (price?: number) => {
    return price != null && Number(price) < 0;
  }

  return <Paper elevation={3} style={{padding: "20px", marginTop: "20px", backgroundColor: "#f9f9f9"}}>
    <Stack spacing={3}>
      <div>
        <SectionHeading>{t("views.create_system.pricing")}</SectionHeading>
        <Grid container spacing={2} sx={{mt: 1}}>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <TextField fullWidth label={t("views.create_system.electricity_price")}
                       variant="outlined"
                       type={"number"} value={values.electricityPrice ?? ""}
                       slotProps={{
                         input: {
                           startAdornment: <InputAdornment position="start">€</InputAdornment>
                         }
                       }}
                       error={incorrectPrice(values.electricityPrice)}
                       helperText={incorrectPrice(values.electricityPrice) ? t("views.create_system.electricity_price_error") : undefined}
                       onChange={(event) => {
                         update({electricityPrice: parseFloatFromInput(event.target.value)})
                       }}/>
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <TextField fullWidth label={t("views.create_system.electricity_price_feed_in")}
                       variant="outlined"
                       type={"number"} value={values.electricityPriceFeedIn ?? ""}
                       slotProps={{
                         input: {
                           startAdornment: <InputAdornment position="start">€</InputAdornment>
                         }
                       }}
                       error={incorrectPrice(values.electricityPriceFeedIn)}
                       helperText={incorrectPrice(values.electricityPriceFeedIn) ? t("views.create_system.electricity_price_error") : undefined}
                       onChange={(event) => {
                         update({electricityPriceFeedIn: parseFloatFromInput(event.target.value)})
                       }}/>
          </Grid>
        </Grid>
      </div>

      {systemType != SolarSystemType.VERY_SIMPLE && systemType != SolarSystemType.SIMPLE && <div>
        <SectionHeading>{t("views.create_system.view_settings")}</SectionHeading>
        <Stack spacing={1} sx={{mt: 1}}>
          <FormControlLabel
            control={<Switch checked={values.productionForTotalPricing} onChange={() => {
              update({productionForTotalPricing: !values.productionForTotalPricing})
            }}/>}
            label={t("views.create_system.total_pricing")}
          />
          <FormControlLabel
            control={<Switch checked={values.totalPricingPublicOverride} onChange={() => {
              update({totalPricingPublicOverride: !values.totalPricingPublicOverride})
            }}/>}
            label={t("views.create_system.total_pricing_override")}
          />
        </Stack>
      </div>}
    </Stack>
  </Paper>
}
