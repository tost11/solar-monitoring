import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import AddIcon from "@mui/icons-material/Add";
import {useState} from "react";
import React from "react";
import {useTranslation} from "react-i18next";
import NamingsModal from "./modal/NamingsModal";
import NamingEntryRow from "./NamingEntryRow";
import SectionHeading from "./SystemForm/SectionHeading";

export interface NamingsManagerProps {
  setNamings: (v:{[key: string]: string}) => void,
  namings: {[key: string]: string},
  doubleId: boolean,
  label: string
}

export default function NamingsManager({namings,setNamings,doubleId,label}: NamingsManagerProps) {

  const{ t } = useTranslation()

  const [modal,setModal] = useState<{open:boolean,index:number|undefined,key:string,id1:string,id2:string,name:string}>({open:false,index:undefined,key:"",id1:"",id2:"",name:""})

  const openAdd = ()=>{
    setModal({open:true,index:undefined,key:"",id1:"",id2:"",name:""})
  }

  const openEdit = (id:string,name:string,index:number)=>{
    if(doubleId){
      let arr = id.split("-")
      setModal({open:true,index,key:id,id1:arr[0],id2:arr[1],name})
    }else{
      setModal({open:true,index,key:id,id1:id,id2:"",name})
    }
  }

  const closeModal = ()=>{
    setModal({open:false,index:undefined,key:"",id1:"",id2:"",name:""})
  }

  const modalSetId = (id:string,second:boolean)=>{
    setModal(m=>({index:m.index,key:m.key,id1:second?m.id1:id,id2:second?id:m.id2,name:m.name,open:m.open}))
  }

  const modalSetName = (name:string)=>{
    setModal(m=>({index:m.index,key:m.key,id1:m.id1,id2:m.id2,name,open:m.open}))
  }

  const saveModal = ()=>{
    let id = modal.id1
    if(doubleId){
      id = id + "-" + modal.id2
    }

    let ret: {[key: string]: string} = {}
    if(modal.index === undefined){
      ret = {...namings}
      ret[id] = modal.name
    }else{
      Object.entries(namings).forEach(([k,v],i)=>{
        if(modal.index == i){
          ret[id]=modal.name
        }else{
          ret[k]=v
        }
      })
    }

    setNamings(ret)
    closeModal()
  }

  const deleteItem = (id:string)=>{
    let ret: {[key: string]: string} = {}
    Object.entries(namings).forEach(([k,v])=>{
      if(id !== k){
        ret[k]=v
      }
    })
    setNamings(ret)
  }

  return <Stack spacing={2}>
    <Stack direction="row" spacing={2} sx={{alignItems: "center"}}>
      <SectionHeading>{label}</SectionHeading>
      <Button variant="outlined" sx={{'& .button-label': {display: {xs: 'none', sm: 'inline'}}, '& .MuiButton-startIcon': {'@media (max-width:599.95px)': {marginRight: 0}}}} startIcon={<AddIcon/>} onClick={openAdd}>
        <span className="button-label">{t("common.add")}</span>
      </Button>
    </Stack>
    <Stack spacing={1}>
      {Object.entries(namings).map(([k,v],i) => {
        let arr:string[] = []
        if(doubleId){
          arr = k.split("-")
        }
        return <NamingEntryRow key={i} name={v} id1={doubleId ? arr[0] : k} id2={doubleId ? arr[1] : undefined} onEdit={()=>openEdit(k,v,i)} onDelete={()=>deleteItem(k)}/>
      })}
    </Stack>
    <NamingsModal
      open={modal.open}
      title={(modal.index === undefined ? t("common.add") : t("common.edit")) + " " + label}
      doubleId={doubleId}
      id1={modal.id1}
      id2={modal.id2}
      name={modal.name}
      onIdChange={modalSetId}
      onNameChange={modalSetName}
      namings={namings}
      originalKey={modal.key !== "" ? modal.key : undefined}
      onSave={saveModal}
      onClose={closeModal}
    />
  </Stack>
}
