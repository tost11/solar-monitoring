import React, {useEffect, useState} from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Modal from "@mui/material/Modal";
import {apiGetAvailableTags, TagDTO} from "../api/UserAPIFunctions";
import {getContrastText} from "./utils/ColorUtils";
import {useTranslation} from "react-i18next";


interface TagModalProps {
  currentTags: TagDTO[]
  addTag: (tag: TagDTO) => void
  onClose:()=>void
  open:boolean
}

export default function TagModal({addTag,onClose,open,currentTags}: TagModalProps) {

  const { t } = useTranslation();

  const [tags, setTags] = useState<TagDTO[]>()

  const closeModal = () => {
    setTags(undefined)
    onClose()
  }

  useEffect(()=> {
    if(open) {
      apiGetAvailableTags().then(res => {
        setTags(res);
      })
    }
  },[open])

  return <Modal
    open={open}
    onClose={closeModal}
    aria-labelledby="modal-modal-title"
    aria-describedby="modal-modal-description"
  >

    <Box className={"Modal"} sx={{maxWidth:"90vw"}}>
      {tags ?
        <div style={{flexWrap:"wrap", display:"flex",padding:"10px",gap:"10px"}}>
          {tags.map((tag,i)=>{
            let inCurrentTags = currentTags.find((curTag)=>curTag.id === tag.id);
            return <Button key={i} style={{
              display: "flex",
              flexWrap: "wrap",
              backgroundColor: tag.color,
              color: getContrastText(tag.color),
              padding: "10px 15px",
              borderRadius: "20px",
              textTransform: "none",
              cursor: inCurrentTags ? "auto" : "pointer"
            }} onClick={() => {
              if (!inCurrentTags) {
                addTag(tag)
              }
            }}>{tag.name}{inCurrentTags && (" (" + t("components.tags.used") +")")}</Button>
          })}
        </div> :
        <div><CircularProgress/>{t("components.tags.loading")}</div>
      }
    </Box>
  </Modal>
}
