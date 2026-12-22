import React from "react";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import {parseFloatFromInput, parseIntFromInput} from "./types";

interface NumberFieldProps {
  label: string
  value: number | undefined
  onChange: (value: number | undefined) => void
  adornment?: string
  adornmentPosition?: "start" | "end"
  placeholder?: string
  error?: boolean
  helperText?: string
  integer?: boolean
  width?: string | number
}

export default function NumberField({label, value, onChange, adornment, adornmentPosition = "end", placeholder, error, helperText, integer, width}: NumberFieldProps) {

  return <TextField
    fullWidth={width === undefined}
    style={width !== undefined ? {width} : undefined}
    type="number"
    label={label}
    variant="outlined"
    placeholder={placeholder}
    value={value ?? ""}
    error={error}
    helperText={helperText}
    slotProps={adornment ? {
      input: {
        [adornmentPosition === "start" ? "startAdornment" : "endAdornment"]: (
          <InputAdornment position={adornmentPosition}>{adornment}</InputAdornment>
        )
      }
    } : undefined}
    onChange={(event) => {
      onChange(integer ? parseIntFromInput(event.target.value) : parseFloatFromInput(event.target.value))
    }}
  />
}
