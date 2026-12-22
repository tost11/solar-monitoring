import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import AddIcon from "@mui/icons-material/Add";
import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import SectionHeading from "./SystemForm/SectionHeading";

interface GraphFilterListProps{
  filters: string[],
  onAdd: (filter:string)=>void,
  onDelete: (filter:string)=>void,
  loading: boolean,
  availableFilters: string[]
}

export default function GraphFilterList({filters, onAdd, onDelete, loading, availableFilters}:GraphFilterListProps) {

  const { t } = useTranslation()
  const [selectedFilter, setSelectedFilter] = useState<string>("")

  const unusedFilters = availableFilters.filter(f => !filters.includes(f));

  return <Stack spacing={2}>
    <SectionHeading>{t("views.create_system.graph_filters_existing")}</SectionHeading>
    {filters.length > 0 ? <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: "wrap", rowGap: "4px"}}>
      {filters.map((filter,i)=><Chip key={i} size="small" label={t("graph_filter." + filter)}
        onDelete={loading ? undefined : () => onDelete(filter)}/>)}
    </Stack> : null}

    <SectionHeading>{t("views.create_system.graph_filters_add")}</SectionHeading>
    <Stack direction="row" spacing={2} useFlexGap sx={{flexWrap: "wrap", alignItems: "center", rowGap: "8px"}}>
      <FormControl style={{minWidth: "250px"}}>
        <InputLabel>{t("views.create_system.graph_filters_filter_name")}</InputLabel>
        <Select
          value={selectedFilter}
          label={t("views.create_system.graph_filters_filter_name")}
          onChange={(e) => setSelectedFilter(e.target.value)}
          disabled={loading || unusedFilters.length === 0}
        >
          {unusedFilters.map((filter) => (
            <MenuItem key={filter} value={filter}>
              {t("graph_filter." + filter)}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Button
        disabled={!selectedFilter || loading}
        variant="outlined"
        startIcon={<AddIcon/>}
        onClick={() => {
          onAdd(selectedFilter);
          setSelectedFilter("");
        }}
      >
        {t("views.create_system.graph_filters_add_button")}
      </Button>
    </Stack>
  </Stack>
}
