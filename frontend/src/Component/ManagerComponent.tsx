import React, {useContext, useEffect} from "react";
import {deleteMangerRelation, ManagerDTO, setManageUser} from "../api/SolarSystemAPI";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import type { SelectChangeEvent } from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import DeleteIcon from '@mui/icons-material/Delete';
import {UserContext} from "../context/UserContext";
import {useTranslation} from "react-i18next";

interface ManagerComponentProps{
  manager:ManagerDTO
  systemId:string
  setListOfManagers:(managerDTOS:ManagerDTO[])=>void
}
export default function ManagerComponent({manager,systemId,setListOfManagers}:ManagerComponentProps){

  const { t } = useTranslation()

  const [role, setRole] = React.useState(manager.role)
  const login = useContext(UserContext);
  const isSelf = login?.id === manager.id;

  useEffect(()=>{
    if(role!=manager.role) {
      setManageUser({id:manager.id, systemId:systemId, role:role}).then(r=>setListOfManagers(r))
    }
  },[role, manager.id, manager.role, systemId, setListOfManagers])

  const deleteManager = () => {
    deleteMangerRelation(manager.id,systemId).then((r)=>setListOfManagers(r.managers))
  }
  return(<Stack direction="row" spacing={1} useFlexGap sx={{alignItems: "center", flexWrap: "wrap", border: 1, borderColor: "divider", borderRadius: 1, backgroundColor: "background.paper", px: "5px", py: "5px", ...(isSelf && {pointerEvents: "none", opacity: 0.6})}}>
    <Typography variant="body1" sx={{fontWeight: "bold", flexGrow: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"}}>{manager.userName}</Typography>
    {isSelf && <Chip label={t("components.manager.you")} size="small" variant="outlined" sx={{flexShrink: 0}}/>}
    <Stack direction="row" spacing={1} useFlexGap sx={{alignItems: "center", flexShrink: 0, marginLeft: "auto"}}>
      <RolePicker role={role} setRole={setRole}/>
      <IconButton size="small" onClick={()=>deleteManager()}><DeleteIcon fontSize="small"/></IconButton>
    </Stack>
  </Stack>)
}
interface RolePickerProps{
  role:string
  setRole:(value:string)=>void
}

function RolePicker ({role,setRole}:RolePickerProps){

  const { t } = useTranslation()
  const labelId = React.useId();

  const handleChange = (event: SelectChangeEvent) => {
    setRole(event.target.value)
  }

  return <FormControl size="small" sx={{mt: "4px"}}>
    <InputLabel id={labelId}>{t("components.manager.permissions")}</InputLabel>
    <Select
      labelId={labelId}
      value={role}
      label={t("components.manager.permissions")}
      onChange={handleChange}
      sx={{minWidth: 150}}
    >
      <MenuItem value={"VIEW"}>{t("components.manager.view")}</MenuItem>
      <MenuItem value={"MANAGE"}>{t("components.manager.manage")}</MenuItem>
      <MenuItem value={"ADMIN"}>{t("components.manager.admin")}</MenuItem>
    </Select>
  </FormControl>
}
