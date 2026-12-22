import {TagDTO} from "../api/UserAPIFunctions";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import React from "react";
import {getContrastText} from "./utils/ColorUtils";

interface TagViewProps {
  tags: TagDTO[],
  onDelete: (tag:TagDTO)=>void,
  showDelete: boolean
}

export default function TagView({tags,onDelete,showDelete}: TagViewProps) {
  return <Stack direction="row" useFlexGap sx={{flexWrap: "wrap", gap: "10px", padding: "10px"}}>
    {tags.map((tag) => {
        const textColor = getContrastText(tag.color);
        return <Chip key={tag.id} label={tag.name}
                     onDelete={showDelete ? () => onDelete(tag) : undefined}
                     sx={{
                       backgroundColor: tag.color,
                       color: textColor,
                       "& .MuiChip-deleteIcon": {color: textColor}
                     }}/>
      }
    )}
  </Stack>
}
