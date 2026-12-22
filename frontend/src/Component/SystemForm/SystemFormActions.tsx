import React from "react";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import {useTranslation} from "react-i18next";

interface SystemFormActionsProps {
  isEdit: boolean
  isLoading: boolean
  onCreate: () => void
  onSave: () => void
  onDelete: () => void
  onToDashboard: () => void
  onUpdateStatistics: () => void
}

export default function SystemFormActions({isEdit, isLoading, onCreate, onSave, onDelete, onToDashboard, onUpdateStatistics}: SystemFormActionsProps) {

  const {t} = useTranslation()

  return <Paper elevation={4} style={{position: "sticky", bottom: 0, margin: "20px 10px 10px", padding: "10px", zIndex: 10, backgroundColor: "background.paper"}}>
    <Stack direction="row" useFlexGap sx={{flexWrap: "wrap", gap: "10px", '& > *': {'@media (max-width:399.95px)': {width: '100%'}}}}>
      {!isEdit ? <Button variant="contained" onClick={onCreate}>{t("views.create_system.create")}</Button> :
        <>
          <Button variant="contained" disabled={isLoading} onClick={onSave}>{t("views.create_system.edit")}</Button>
          <Button color={"error"} variant="contained" disabled={isLoading} onClick={onDelete}>{t("views.create_system.delete")}</Button>
        </>
      }
      {isEdit && <Button variant="contained" onClick={onToDashboard}>{t("views.create_system.to_dashboard")}</Button>}
      {isEdit && <Button variant="contained" onClick={onUpdateStatistics}>{t("views.create_system.statistic_update")}</Button>}
    </Stack>
  </Paper>
}
