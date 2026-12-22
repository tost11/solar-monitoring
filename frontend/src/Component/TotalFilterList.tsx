import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import React from "react";

interface TotalFilterListProps{
  filters: string[],
  onDelete: (filter:string)=>void,
  loading: boolean
}

export default function TotalFilterList({filters, onDelete, loading}:TotalFilterListProps) {
  if (filters.length === 0) {
    return null;
  }
  return <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: "wrap", rowGap: "4px"}}>
    {filters.map((filter,i)=><Chip key={i} size="small" label={filter}
      onDelete={loading ? undefined : () => onDelete(filter)}/>)}
  </Stack>
}
