import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface SectionHeadingProps {
  icon?: React.ReactNode
  children: React.ReactNode
}

export default function SectionHeading({icon, children}: SectionHeadingProps) {
  return <Box sx={{display: "flex", alignItems: "center", gap: 1}}>
    {icon}
    <Typography variant="h6">{children}</Typography>
  </Box>
}
