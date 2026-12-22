import React from "react";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Grid from "@mui/material/Grid";
import {useTranslation} from "react-i18next";
import moment from "moment-timezone";
import {SolarSystemPublicMode} from "../../api/SolarSystemAPI";
import SolarSystemTypeSelect from "../SolarSystemTypeSelect";
import MyTimezonePicker from "../time/MyTimezonePicker";
import {SystemFormTabProps} from "./types";

export default function GeneralTab({values, update}: SystemFormTabProps) {

  const {t} = useTranslation()

  return <Paper elevation={3} style={{padding: "20px", marginTop: "20px", backgroundColor: "#f9f9f9"}}>
    <Grid container spacing={2}>
      <Grid size={{xs: 12, sm: 6, md: 4}}>
        <FormControl fullWidth>
          <InputLabel>{t("views.create_system.system_type")}</InputLabel>
          <SolarSystemTypeSelect fullWidth fontSize="medium" selected={values.systemType}
                                 setSelected={(v) => update({systemType: v ?? values.systemType})}/>
        </FormControl>
      </Grid>
      <Grid size={{xs: 12, sm: 6, md: 4}}>
        <TextField fullWidth type="text" label={t("views.create_system.system_name")} value={values.systemName}
                   onChange={event => update({systemName: event.target.value})}/>
      </Grid>
      <Grid size={{xs: 12, sm: 6, md: 4}}>
        <TextField
          fullWidth
          type="text"
          label={t("views.create_system.public_name")}
          value={values.publicName}
          onChange={event => update({publicName: event.target.value})}
          helperText={t("views.create_system.public_name_help")}
        />
      </Grid>
      <Grid size={12}>
        <TextField
          fullWidth
          multiline
          rows={4}
          label={t("views.create_system.description")}
          placeholder={t("views.create_system.description_placeholder")}
          value={values.description}
          onChange={event => update({description: event.target.value})}
          helperText={t("views.create_system.description_help")}
        />
      </Grid>
      <Grid size={{xs: 12, sm: 6, md: 4}}>
        <TextField fullWidth label={t("common.creation_date")} type="date"
                   slotProps={{inputLabel: {shrink: true}}}
                   value={values.buildingDate ? moment(values.buildingDate).format("yyyy-MM-DD") : ""}
                   onChange={event => update({buildingDate: moment(event.target.value)})}/>
      </Grid>
      <Grid size={{xs: 12, sm: 6, md: 4}}>
        <MyTimezonePicker
          value={values.timezone}
          onChange={(zone) => update({timezone: zone as string})}
        />
      </Grid>
      <Grid size={{xs: 12, sm: 6, md: 4}}>
        <FormControl fullWidth>
          <InputLabel>{t("system_common.public_mode")}</InputLabel>
          <Select
            value={values.publicMode}
            label={t("system_common.public_mode")}
            onChange={(event) => {
              update({publicMode: event.target.value as SolarSystemPublicMode})
            }}
          >
            <MenuItem value={"NONE"} sx={{whiteSpace: 'pre-wrap'}}>
              {t("system_common.public_mode_none")}
            </MenuItem>
            <MenuItem value={"PRODUCTION"} sx={{whiteSpace: 'pre-wrap'}}>
              {t("system_common.public_mode_producion")}
            </MenuItem>
            <MenuItem value={"ALL"} sx={{whiteSpace: 'pre-wrap'}}>
              {t("system_common.public_mode_all")}
            </MenuItem>
          </Select>
        </FormControl>
      </Grid>
    </Grid>
  </Paper>
}
