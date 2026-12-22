import React, {useEffect, useState} from "react";
import {editUserAdmin, findUsersForSettings, UserDTO} from "../api/UserAPIFunctions";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import UserTable from "../Component/UserTable";
import {ConfigDTO, fetchApplicationConfig, fetchSetRegistration} from "../api/AdminApiFunctions";
import {useTranslation} from "react-i18next";

export default function SettingsView() {

  const { t } = useTranslation();

  const [selectUser, setSelectUser] = useState<UserDTO>()
  const [response, ] = useState(false)
  const [userList, setUserList] = useState<UserDTO[]>([])
  const [searchName,setSearchName] = useState<string>("")
  const [timer,setTimer] = useState<ReturnType<typeof setTimeout>|null>(null);
  const [config,setConfig] = useState<ConfigDTO>();

  const loadTable = () => {
    findUsersForSettings(searchName).then((r) => {
      if (r != null) {
        setUserList(r)
      }
    })
  }
  const setNewTimer = (v:()=>void)=>{
    if(timer){
      clearTimeout(timer);
    }
    setTimer(setTimeout(v,400))
  }

  const onSearchNameChange = (value: string) => {
    setSearchName(value)
    setSelectUser(undefined)
    if (value == "") {
      if (timer) {
        clearTimeout(timer)
      }
      setTimer(null)
      setUserList([])
    } else {
      setNewTimer(() => {
        loadTable()
      })
    }
  }

  useEffect(()=>{
    fetchApplicationConfig().then(setConfig)
  },[])

  const changeRegistration = ()=>{
    let newVal = !config?.isRegistrationEnabled;
    fetchSetRegistration(newVal).then(()=> {
      setConfig({...config, isRegistrationEnabled: newVal})
    })
  }

  return<div>
    <h1>{t("common.settings")}</h1>
    <h2>{t("views.settings.application_config")}</h2>
    {config && <div>
      {t("views.settings.registration_enabled")}:
      <Switch
          checked={config.isRegistrationEnabled}
          onChange={changeRegistration}
          slotProps={{ input: { 'aria-label': 'controlled' } }}
      />
    </div>}

    <h2>{t("views.settings.user_config")}</h2>

    {response && <Alert severity={"success"}>
      {selectUser?.name}
    </Alert>}
    <TextField className={"Input"} type="text" name="UserName" value={searchName}
               placeholder="Search for User" onChange={(event) => onSearchNameChange(event.target.value as string)}/>
    {userList &&
      <UserTable userList={userList} setSelectUser={setSelectUser} selectUser={selectUser}/>
    }

    {selectUser && <div>
      <h2>{t("views.settings.edit_user")}</h2>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <b>{t("common.username")}:</b>
          <TextField className={"Input"} type="text" value={selectUser.name} onChange={(event) => {
              setSelectUser({
                ...selectUser,
                name:event.target.value as string
              });
            }
          }/>
        </Stack>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <b>{t("common.mail")}:</b>
        <TextField className={"Input"} type="text" value={selectUser.mail} onChange={(event) => {
          setSelectUser({
            ...selectUser,
            mail:event.target.value as string
          });
        }
        }/>
      </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <b>{t("views.settings.max_systems")}:</b>
          <TextField className={"Input"} type="number" name="numberOfMaxSystems" value={selectUser.numAllowedSystems}
                     placeholder="Witch User make to Admin" onChange={(event) => {
               if (!isNaN(Number(event.target.value))) {
                 setSelectUser({
                   ...selectUser,
                   numAllowedSystems: Number(event.target.value)
                 })
               }
             }}/>
        </Stack>

        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <b>{t("views.settings.admin")}:</b>
          <Typography>{t("common.no")}</Typography>
          <Switch checked={selectUser.admin} onChange={() => {
            setSelectUser({
              ...selectUser,
              admin: !selectUser.admin
            })
          }}/>
          <Typography>{t("common.yes")}</Typography>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <b>{t("views.settings.deleted")}:</b>
          <Typography>{t("common.no")}</Typography>
          <Switch checked={selectUser.deleted} onChange={() => {
            setSelectUser({
              ...selectUser,
              deleted: !selectUser.deleted
            })
          }}/>
          <Typography>{t("common.yes")}</Typography>
        </Stack>

        <Button variant="outlined" onClick={() => {
          editUserAdmin(selectUser).then(() => {
            loadTable()
            setSelectUser(undefined)
          })
        }}>{t("views.settings.save_user")}</Button>
      </div>
      }
    </div>
}
