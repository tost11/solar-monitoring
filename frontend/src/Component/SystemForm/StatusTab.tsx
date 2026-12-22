import React, {useState} from "react";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import {useTranslation} from "react-i18next";
import {BooleanStatus, addBooleanStatus, deleteBooleanStatus} from "../../api/SolarSystemAPI";
import SetStatusList from "../SetStatusList";
import SectionHeading from "./SectionHeading";

interface StatusTabProps {
  systemId: string
  initialStatuses?: BooleanStatus[]
}

export default function StatusTab({systemId, initialStatuses}: StatusTabProps) {

  const {t} = useTranslation()

  const [booleanStatus, setBooleanStatus] = useState<BooleanStatus[]>(initialStatuses || [])
  const [loading, setLoading] = useState(false)
  const [newStatusName, setNewStatusName] = useState<string>("")

  const addToBooleanStatus = (newOne: BooleanStatus) => {
    let v = [...booleanStatus]
    v.push(newOne)
    setBooleanStatus(v)
    setLoading(false)
    setNewStatusName("")
  }

  const internalDeleteBooleanStatus = (_systemId: string, status: BooleanStatus) => {
    setLoading(true)
    deleteBooleanStatus(_systemId, status.name).then(() => {
      let arr: BooleanStatus[] = []
      booleanStatus.forEach(v => {
        if (v.name !== status.name) {
          arr.push(v)
        }
      })
      setBooleanStatus(arr)
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })
  }

  return <Paper elevation={3} style={{padding: "20px", marginTop: "20px", backgroundColor: "#f9f9f9"}}>
    <Stack spacing={3}>
      <Stack spacing={1}>
        <SectionHeading>{t("views.edit_system.status_existing")}</SectionHeading>
        {booleanStatus.length === 0
          ? <Typography variant="body2" color="text.secondary">{t("views.edit_system.status_empty")}</Typography>
          : <SetStatusList
              booleanStatus={booleanStatus}
              systemId={systemId}
              internalSetBooleanStatus={setBooleanStatus}
              internalDeleteBooleanStatus={internalDeleteBooleanStatus}
              loading={loading}
              setLoading={setLoading}
            />}
      </Stack>

      <Divider/>

      <Stack spacing={2}>
        <SectionHeading>{t("views.edit_system.status_add_header")}</SectionHeading>
        <Stack direction="row" spacing={2} useFlexGap sx={{flexWrap: "wrap", alignItems: "center", rowGap: "8px"}}>
          <TextField
            style={{width: "250px"}}
            size="small"
            type="text"
            label={t("views.edit_system.status_add_header")}
            value={newStatusName}
            onChange={event => setNewStatusName(event.target.value)}
          />
          <Button
            disabled={newStatusName == undefined || newStatusName.length == 0 || loading}
            variant="outlined"
            startIcon={<AddIcon/>}
            onClick={() => {
              setLoading(true)
              addBooleanStatus(systemId, newStatusName).then(addToBooleanStatus).catch(() => {
                setLoading(false)
              })
            }}
          >
            {t("views.edit_system.status_add")}
          </Button>
        </Stack>
      </Stack>
    </Stack>
  </Paper>
}
