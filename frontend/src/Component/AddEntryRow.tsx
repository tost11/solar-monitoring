import React from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import AddIcon from "@mui/icons-material/Add";

interface AddEntryRowProps {
  children: React.ReactNode
  onAdd: () => void
  disabled: boolean
  label: string
  showAddIcon?: boolean
}

export default function AddEntryRow({children, onAdd, disabled, label, showAddIcon = true}: AddEntryRowProps) {
  return <Stack direction="row" spacing={2} useFlexGap sx={{flexWrap: "wrap", alignItems: "center", rowGap: "8px"}}>
    {children}
    <Button
      disabled={disabled}
      variant="outlined"
      startIcon={showAddIcon ? <AddIcon/> : undefined}
      onClick={onAdd}
    >
      {label}
    </Button>
  </Stack>
}
