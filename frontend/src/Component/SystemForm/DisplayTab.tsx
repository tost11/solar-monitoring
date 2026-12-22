import React, {useState} from "react";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import AddIcon from "@mui/icons-material/Add";
import {useTranslation} from "react-i18next";
import {SolarSystemType} from "../../api/SolarSystemAPI";
import TotalFilterList from "../TotalFilterList";
import GraphFilterList from "../GraphFilterList";
import ConfirmModal from "../modal/ConfirmModal";
import SectionHeading from "./SectionHeading";
import {SystemFormTabProps, AVAILABLE_GRAPH_FILTERS, parseIntFromInput} from "./types";
import {FILTER_PRESETS, FilterPreset} from "./filterPresets";

export default function DisplayTab({values, update, loading}: SystemFormTabProps) {

  const {t} = useTranslation()
  const {systemType} = values

  const [newFilterName, setNewFilterName] = useState<string>("")
  const [presetToApply, setPresetToApply] = useState<FilterPreset | null>(null)

  const addTotalFilter = () => {
    if (newFilterName && !values.totalFilter.includes(newFilterName)) {
      update({totalFilter: [...values.totalFilter, newFilterName]});
      setNewFilterName("");
    }
  };

  const deleteTotalFilter = (filter: string) => {
    update({totalFilter: values.totalFilter.filter(f => f !== filter)});
  };

  const addGraphFilter = (filter: string) => {
    if (filter && !values.graphFilter.includes(filter)) {
      update({graphFilter: [...values.graphFilter, filter]});
    }
  };

  const deleteGraphFilter = (filter: string) => {
    update({graphFilter: values.graphFilter.filter(f => f !== filter)});
  };

  return <Paper elevation={3} style={{padding: "20px", marginTop: "20px", backgroundColor: "#f9f9f9"}}>
    <Stack spacing={3}>
      {systemType != SolarSystemType.VERY_SIMPLE && systemType != SolarSystemType.SIMPLE && <div>
        <SectionHeading>{t("views.create_system.view_settings")}</SectionHeading>
        <Stack spacing={1} sx={{mt: 1}}>
          <FormControlLabel
            control={<Switch checked={values.hideTotalConsumption} onChange={() => {
              update({hideTotalConsumption: !values.hideTotalConsumption})
            }}/>}
            label={t("views.create_system.total_consumption")}
          />
          {(systemType === SolarSystemType.GRID || systemType === SolarSystemType.GRID_BATTERY) &&
            <FormControlLabel
              control={<Switch checked={values.showGridInfo} onChange={() => {
                update({showGridInfo: !values.showGridInfo})
              }}/>}
              label={t("views.create_system.show_grid_info")}
            />
          }
          <TextField style={{width: "250px"}} type={"number"} label={t("views.create_system.delay")} min={1}
                     variant="outlined" placeholder="30" value={values.defaultDelay ? values.defaultDelay : ""}
                     onChange={(event) => {
                       update({defaultDelay: parseIntFromInput(event.target.value)})
                     }}/>
        </Stack>
      </div>}

      <Divider/>

      <Stack spacing={2}>
        <SectionHeading>{t("views.create_system.filter_presets")}</SectionHeading>
        <Stack direction="row" spacing={2} useFlexGap sx={{flexWrap: "wrap", rowGap: "8px"}}>
          {FILTER_PRESETS.map(preset => <Button key={preset.key} variant="outlined"
            onClick={() => setPresetToApply(preset)}>
            {t(preset.labelKey)}
          </Button>)}
        </Stack>
      </Stack>

      <ConfirmModal
        open={!!presetToApply}
        question={t("views.create_system.preset_confirm")}
        onConfirm={() => {
          if (presetToApply) {
            update({totalFilter: [...presetToApply.totalFilter], graphFilter: [...presetToApply.graphFilter]})
          }
        }}
        onClose={() => setPresetToApply(null)}
      />

      <Divider/>

      <Stack spacing={2}>
        <SectionHeading>{t("views.create_system.total_filters")}</SectionHeading>
        {values.totalFilter.length === 0
          ? <Typography variant="body2" color="text.secondary">{t("views.create_system.total_filters_empty")}</Typography>
          : <TotalFilterList filters={values.totalFilter} onDelete={deleteTotalFilter} loading={loading || false}/>}
        <Stack direction="row" spacing={2} useFlexGap sx={{flexWrap: "wrap", alignItems: "center", rowGap: "8px"}}>
          <TextField style={{width: "250px"}} size="small"
                     type="text"
                     label={t("views.create_system.total_filters_filter_name")}
                     value={newFilterName}
                     onChange={event => setNewFilterName(event.target.value)}
          />
          <Button
            disabled={!newFilterName || newFilterName.length === 0 || (loading || false)}
            variant="outlined"
            startIcon={<AddIcon/>}
            onClick={addTotalFilter}
          >
            {t("views.create_system.total_filters_add_button")}
          </Button>
        </Stack>
        <Alert severity="info">
          <Stack spacing={0.5}>
            <Typography component="div">{t("views.create_system.total_filters_help")}</Typography>
            <ul>
              <li>{t("views.create_system.total_filters_produced")}</li>
              <li>{t("views.create_system.total_filters_consumed")}</li>
              <li>{t("views.create_system.total_filters_battery")}</li>
              <li>{t("views.create_system.total_filters_grid_consumed")}</li>
              <li>{t("views.create_system.total_filters_grid_feedin")}</li>
              <li>{t("views.create_system.total_filters_price")}</li>
            </ul>
          </Stack>
        </Alert>
      </Stack>

      <Divider/>

      <GraphFilterList
        filters={values.graphFilter}
        onAdd={addGraphFilter}
        onDelete={deleteGraphFilter}
        loading={loading || false}
        availableFilters={AVAILABLE_GRAPH_FILTERS}
      />
    </Stack>
  </Paper>
}
