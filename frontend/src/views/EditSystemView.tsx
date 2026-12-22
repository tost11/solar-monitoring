import React, {useEffect, useState} from "react";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import {EditSolarSystemDTO, getSystemForEdit} from "../api/SolarSystemAPI";
import {useParams} from "react-router-dom";
import CreateSystemView from "./CreateSystemView";

type EditSystemData = EditSolarSystemDTO & {id: string};

export default function EditSystemView() {

  const [data, setData] = useState<EditSystemData | undefined>()

  const params = useParams()

  useEffect(() => {
    if (params.id) {
      getSystemForEdit(params.id).then((res) => {
        setData(res as EditSystemData)
      }).catch(err => {
        console.error("Error loading system for edit:", err)
        console.error("Error details:", err.message, err.stack)
      })
    }
  }, [params.id])

  if (!data) {
    return <Box sx={{display: "flex", justifyContent: "center", mt: 4}}><CircularProgress/></Box>
  }

  return <CreateSystemView data={data}/>
}
