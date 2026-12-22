import React from "react";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import {useTranslation} from "react-i18next";
import {SolarSystemType} from "../../api/SolarSystemAPI";
import SectionHeading from "./SectionHeading";
import FormSection from "./FormSection";
import NumberField from "../NumberField";
import FormSwitch from "./FormSwitch";
import {SystemFormTabProps} from "./types";

export default function PricingTab({values, update}: SystemFormTabProps) {

  const {t} = useTranslation()
  const {systemType} = values

  const incorrectPrice = (price?: number) => {
    return price != null && Number(price) < 0;
  }

  return <FormSection>
    <Stack spacing={3}>
      <div>
        <SectionHeading>{t("views.create_system.pricing")}</SectionHeading>
        <Grid container spacing={2} sx={{mt: 1}}>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <NumberField label={t("views.create_system.electricity_price")} adornment="€" adornmentPosition="start"
                         value={values.electricityPrice}
                         error={incorrectPrice(values.electricityPrice)}
                         helperText={incorrectPrice(values.electricityPrice) ? t("views.create_system.electricity_price_error") : undefined}
                         onChange={(v) => update({electricityPrice: v})}/>
          </Grid>
          <Grid size={{xs: 12, sm: 6, md: 4}}>
            <NumberField label={t("views.create_system.electricity_price_feed_in")} adornment="€" adornmentPosition="start"
                         value={values.electricityPriceFeedIn}
                         error={incorrectPrice(values.electricityPriceFeedIn)}
                         helperText={incorrectPrice(values.electricityPriceFeedIn) ? t("views.create_system.electricity_price_error") : undefined}
                         onChange={(v) => update({electricityPriceFeedIn: v})}/>
          </Grid>
        </Grid>
      </div>

      {systemType != SolarSystemType.VERY_SIMPLE && systemType != SolarSystemType.SIMPLE && <div>
        <SectionHeading>{t("views.create_system.view_settings")}</SectionHeading>
        <Stack spacing={1} sx={{mt: 1}}>
          <FormSwitch label={t("views.create_system.total_pricing")} checked={values.productionForTotalPricing}
                      onChange={(v) => update({productionForTotalPricing: v})}/>
          <FormSwitch label={t("views.create_system.total_pricing_override")} checked={values.totalPricingPublicOverride}
                      onChange={(v) => update({totalPricingPublicOverride: v})}/>
        </Stack>
      </div>}
    </Stack>
  </FormSection>
}
