import React, {useState} from "react";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import {useTranslation} from "react-i18next";
import {apiAddTagToSystem, apiRemoveTagFromSystem, TagDTO} from "../../api/UserAPIFunctions";
import TagView from "../TagView";
import TagModal from "../TagModal";

interface TagsTabProps {
  systemId: string
  initialTags?: TagDTO[]
}

export default function TagsTab({systemId, initialTags}: TagsTabProps) {

  const {t} = useTranslation()

  const [tags, setTags] = useState<TagDTO[]>(initialTags || [])
  const [tagModalOpen, setTagModalOpen] = useState(false)

  const addTagToSystem = (tag: TagDTO) => {
    apiAddTagToSystem(systemId, tag.id).then(() => {
      setTags([...tags, tag])
      setTagModalOpen(false)
    })
  }

  const deleteTagFromSystem = (tag: TagDTO) => {
    apiRemoveTagFromSystem(systemId, tag.id).then(() => {
      let newTags: TagDTO[] = []
      for (let v of tags) {
        if (v.id !== tag.id) {
          newTags.push(v)
        }
      }
      setTags(newTags)
    })
  }

  return <Paper elevation={3} style={{padding: "20px", marginTop: "20px", backgroundColor: "#f9f9f9"}}>
    <TagModal
      addTag={addTagToSystem}
      open={tagModalOpen}
      currentTags={tags}
      onClose={() => setTagModalOpen(false)}
    />
    <Stack spacing={2}>
      {tags.length === 0
        ? <Typography variant="body2" color="text.secondary">{t("views.edit_system.tag_empty")}</Typography>
        : <TagView showDelete tags={tags} onDelete={deleteTagFromSystem}/>}
      <Button variant="outlined" startIcon={<AddIcon/>} onClick={() => setTagModalOpen(true)}>
        {t("views.edit_system.tag_add")}
      </Button>
    </Stack>
  </Paper>
}
