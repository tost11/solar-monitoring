import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import React from "react";
import {useTranslation} from "react-i18next";

export interface NamingEntryRowProps {
  name: string
  id1: string
  id2?: string
  onEdit: () => void
  onDelete: () => void
}

export default function NamingEntryRow({name, id1, id2, onEdit, onDelete}: NamingEntryRowProps) {

  const {t} = useTranslation()

  return <Stack direction="row" spacing={1} sx={{alignItems: "center", justifyContent: "space-between", maxWidth: "500px", border: 1, borderColor: "divider", borderRadius: 1, backgroundColor: "background.paper", px: "5px", pt: "10px", pb: "5px"}}>
    <Stack direction="row" spacing={1} sx={{alignItems: "center", minWidth: 0}}>
      <Typography variant="body1" sx={{textAlign: "left", fontWeight: "bold", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"}}>{name}</Typography>
      <Stack direction="row" spacing={1} sx={{alignItems: "center", flexShrink: 0}}>
        <Typography variant="body1" sx={{display: {xs: 'none', sm: 'block'}}}>{(id2 ? t("common.device") : t("common.id")) + ":"}</Typography>
        <Chip label={id1} size="small" variant="outlined"/>
      </Stack>
      {id2 && <Stack direction="row" spacing={1} sx={{alignItems: "center", flexShrink: 0}}>
        <Typography variant="body1" sx={{display: {xs: 'none', sm: 'block'}}}>{t("common.id")}:</Typography>
        <Chip label={id2} size="small" variant="outlined"/>
      </Stack>}
    </Stack>
    <Box sx={{display: "flex", flexShrink: 0}}>
      <IconButton size="small" onClick={onEdit}><EditIcon fontSize="small"/></IconButton>
      <IconButton size="small" onClick={onDelete}><DeleteIcon fontSize="small"/></IconButton>
    </Box>
  </Stack>
}
