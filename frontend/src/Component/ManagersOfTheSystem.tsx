import React, {useState} from "react"
import {ManagerDTO, setManageUser} from "../api/SolarSystemAPI";
import ManagerComponent from "./ManagerComponent";
import Stack from "@mui/material/Stack";
import {useTranslation} from "react-i18next";
import SearchUser from "./SearchUser";
import AddEntryRow from "./AddEntryRow";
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
    <AddEntryRow
      disabled={!userToManager}
      showAddIcon={false}
      onAdd={() => {
        if (!userToManager) {
          return
        }
        setManageUser({id:userToManager.id,systemId:systemId,role:"VIEW"}).then((r)=> {
          setListOfManagers(r)
        })
      }}
      label={t("components.manager.add_user")}
    >
      <SearchUser setUser={setUserToManager}/>
    </AddEntryRow>
    {listOfManagers && listOfManagers.map((m, i) =>
      <ManagerComponent key={i} manager={m} systemId={systemId} setListOfManagers={setListOfManagers}/>)}
  </Stack>
}
