import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import InputAdornment from "@mui/material/InputAdornment";
import SearchIcon from "@mui/icons-material/Search";
import React, {useRef, useState, type ChangeEvent} from "react";
import {useTranslation} from "react-i18next";
import {findUsers, GenericDataDTO} from "../api/UserAPIFunctions";

interface SearchUserProps {
  setUser: (v: GenericDataDTO|null) => void
}

export default function SearchUser({setUser}: SearchUserProps) {
  const {t} = useTranslation()
  const [userList, setUserList] = useState<GenericDataDTO[]>([])
  const [selected, setSelected] = useState<GenericDataDTO | null>(null);
  const timerRef = useRef<NodeJS.Timeout|null>(null);

  const setNewTimer = (v:()=>void)=>{
    if(timerRef.current){
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(v,400)
  }

  const searchInputChanged = (event: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>)=>{
    let nameToFind = event.target.value;
    if(nameToFind.length < 3){
      return;
    }
    setNewTimer(()=>{
      findUsers(nameToFind).then((r) => {
        setUserList(r);
      })
    })
  }

  const userSelected = (_event: React.SyntheticEvent, newValue: GenericDataDTO | string | null)=>{
    if(newValue == null || newValue === ""){
      setSelected(null)
      setUser(null)
      return
    }
    if(typeof newValue !== "string"){
      setSelected(newValue)
      setUser(newValue)
    }
  }

  return (
    <Autocomplete<GenericDataDTO, false, false, true>
      value={selected}
      options={userList}
      onChange={userSelected}
      getOptionLabel={(option)=>typeof option === "string" ? option : option.name}
      selectOnFocus
      clearOnBlur
      handleHomeEndKeys
      sx={{width: 300}}
      freeSolo
      renderInput={(params) => (
        <TextField {...params} onChange={searchInputChanged}
          placeholder={t("common.search_user")}
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.slotProps.input,
              startAdornment: (
                <>
                  <InputAdornment position="start"><SearchIcon fontSize="small"/></InputAdornment>
                  {params.slotProps.input.startAdornment}
                </>
              )
            }
          }}/>
      )}/>
  );
}
