import React from "react";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";

interface FormSwitchProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export default function FormSwitch({label, checked, onChange}: FormSwitchProps) {
  return <FormControlLabel
    control={<Switch checked={checked} onChange={() => onChange(!checked)}/>}
    label={label}
  />
}
