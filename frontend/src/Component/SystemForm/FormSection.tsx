import React from "react";
import Paper from "@mui/material/Paper";

interface FormSectionProps {
  children: React.ReactNode
}

export default function FormSection({children}: FormSectionProps) {
  return <Paper elevation={3} style={{padding: "20px", marginTop: "20px", backgroundColor: "#f9f9f9"}}>
    {children}
  </Paper>
}
