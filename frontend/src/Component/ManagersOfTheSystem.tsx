import React, {useState} from "react"
import {ManagerDTO, setManageUser} from "../api/SolarSystemAPI";
import ManagerComponent from "./ManagerComponent";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import {useTranslation} from "react-i18next";
import SearchUser from "./SearchUser";
import {GenericDataDTO} from "../api/UserAPIFunctions";

interface ManagersOfTheSystemProps{
  systemId:string,
  initManagers:ManagerDTO[]
}

export default function ManagersOfTheSystem({systemId,initManagers}:ManagersOfTheSystemProps){
  const {t} = useTranslation()
  const [listOfManagers,setListOfManagers] = useState<ManagerDTO[]>(initManagers);

  //manager for search field
  const [userToManager,setUserToManager]=useState<GenericDataDTO|null>(null)

  return <Stack spacing={2}>
    <Stack direction="row" spacing={2} useFlexGap sx={{alignItems: "center", flexWrap: "wrap", rowGap: "8px"}}>
      <SearchUser setUser={setUserToManager}/>
      <Button disabled={!userToManager} variant="outlined" onClick={()=>{
        if (!userToManager) {
          return
        }
        setManageUser({id:userToManager.id,systemId:systemId,role:"VIEW"}).then((r)=> {
          setListOfManagers(r)
        })
      }}>{t("components.manager.add_user")}</Button>
    </Stack>
    {listOfManagers && listOfManagers.map((m, i) =>
      <ManagerComponent key={i} manager={m} systemId={systemId} setListOfManagers={setListOfManagers}/>)}
  </Stack>
}
