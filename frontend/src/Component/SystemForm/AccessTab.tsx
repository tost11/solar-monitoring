import React from "react";
import FormSection from "./FormSection";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import {useTranslation} from "react-i18next";
import {AccessTokenResponseDTO, ManagerDTO} from "../../api/SolarSystemAPI";
import ManagersOfTheSystem from "../ManagersOfTheSystem";
import TokenManagement from "../TokenManagement";
import SectionHeading from "./SectionHeading";

interface AccessTabProps {
  systemId: string
  managers?: ManagerDTO[]
  tokens?: AccessTokenResponseDTO[]
}

export default function AccessTab({systemId, managers, tokens}: AccessTabProps) {

  const {t} = useTranslation()

  return <FormSection>
    <Stack spacing={3}>
      {managers && <Stack spacing={1}>
        <SectionHeading>{t("views.edit_system.permission_header")}</SectionHeading>
        <ManagersOfTheSystem initManagers={managers} systemId={systemId}/>
      </Stack>}

      {managers && tokens && <Divider/>}

      {tokens && <Stack spacing={1}>
        <SectionHeading>{t("views.edit_system.tokens_header")}</SectionHeading>
        <TokenManagement systemId={systemId} initialTokens={tokens}/>
      </Stack>}
    </Stack>
  </FormSection>
}
