import React, {useState} from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import {useTranslation} from "react-i18next";
import {SolarSystemType} from "../../api/SolarSystemAPI";
import TotalFilterList from "../TotalFilterList";
import GraphFilterList from "../GraphFilterList";
import AddEntryRow from "../AddEntryRow";
import ConfirmModal from "../modal/ConfirmModal";
import SectionHeading from "./SectionHeading";
import FormSection from "./FormSection";
import NumberField from "../NumberField";
import FormSwitch from "./FormSwitch";
import {SystemFormTabProps, AVAILABLE_GRAPH_FILTERS} from "./types";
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

  return <FormSection>
    <Stack spacing={3}>
      {systemType != SolarSystemType.VERY_SIMPLE && systemType != SolarSystemType.SIMPLE && <div>
        <SectionHeading>{t("views.create_system.view_settings")}</SectionHeading>
        <Stack spacing={1} sx={{mt: 1}}>
          <FormSwitch label={t("views.create_system.total_consumption")} checked={values.hideTotalConsumption}
                      onChange={(v) => update({hideTotalConsumption: v})}/>
          {(systemType === SolarSystemType.GRID || systemType === SolarSystemType.GRID_BATTERY) &&
            <FormSwitch label={t("views.create_system.show_grid_info")} checked={values.showGridInfo}
                        onChange={(v) => update({showGridInfo: v})}/>
          }
          <NumberField label={t("views.create_system.delay")} placeholder="30" integer width="250px"
                       value={values.defaultDelay}
                       onChange={(v) => update({defaultDelay: v})}/>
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
        <AddEntryRow
          disabled={!newFilterName || (loading || false)}
          onAdd={addTotalFilter}
          label={t("views.create_system.total_filters_add_button")}
        >
          <TextField style={{width: "250px"}} size="small"
                     type="text"
                     label={t("views.create_system.total_filters_filter_name")}
                     value={newFilterName}
                     onChange={event => setNewFilterName(event.target.value)}
          />
        </AddEntryRow>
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
  </FormSection>
}
