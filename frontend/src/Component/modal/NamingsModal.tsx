import React from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import {useTranslation} from "react-i18next";

export interface NamingsModalProps {
  open: boolean
  title: string
  doubleId: boolean
  id1: string
  id2: string
  name: string
  onIdChange: (id: string, second: boolean) => void
  onNameChange: (name: string) => void
  namings: {[key: string]: string}
  originalKey: string | undefined
  onSave: () => void
  onClose: () => void
}

export default function NamingsModal({open, title, doubleId, id1, id2, name, onIdChange, onNameChange, namings, originalKey, onSave, onClose}: NamingsModalProps) {

  const {t} = useTranslation()

  const sanitizeId = (v: string) => v.replace(/\D/g, "").replace(/^0+(?=\d)/, "")

  let newId = id1
  if (doubleId) {
    newId = newId + "-" + id2
  }
  let isDuplicate = id1 !== "" && (!doubleId || id2 !== "")
    && namings[newId] !== undefined && (originalKey === undefined || newId !== originalKey)

  return <Dialog open={open} onClose={onClose} aria-labelledby="namings-modal-title">
    <DialogTitle id="namings-modal-title">{title}</DialogTitle>
    <DialogContent>
      <Stack direction="row" spacing={2} useFlexGap sx={{flexWrap: "wrap", alignItems: "center", pt: 1, rowGap: "8px"}}>
        <TextField size="small" style={{width: "120px"}} label={doubleId ? t("common.device-sub")+" Id":"Id"} variant="outlined" slotProps={{htmlInput: {inputMode: "numeric"}}} value={id1} onChange={e=>onIdChange(sanitizeId(e.target.value),false)}/>
        {doubleId && <TextField size="small" style={{width: "120px"}} label="Id" variant="outlined" slotProps={{htmlInput: {inputMode: "numeric"}}} value={id2} onChange={e=>onIdChange(sanitizeId(e.target.value),true)}/>}
        <TextField size="small" style={{width: "200px"}} label={t("common.name")} variant="outlined" value={name} onChange={e=>onNameChange(e.target.value)}/>
      </Stack>
      {isDuplicate && <Typography variant="caption" color="error">{t("common.id_already_exists")}</Typography>}
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose} color="primary">{t("common.cancel")}</Button>
      <Button disabled={id1 === "" || (doubleId && id2 === "") || name === "" || isDuplicate} onClick={onSave} variant="contained" color="primary">{t("common.save")}</Button>
    </DialogActions>
  </Dialog>
}
