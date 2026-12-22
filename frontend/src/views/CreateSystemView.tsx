import React, {useState} from "react";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import {useMediaQuery} from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import PaymentsIcon from "@mui/icons-material/Payments";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DevicesIcon from "@mui/icons-material/Devices";
import TuneIcon from "@mui/icons-material/Tune";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import LabelIcon from "@mui/icons-material/Label";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import {toast} from "react-toastify";
import {useNavigate} from "react-router-dom";
import {useTranslation} from "react-i18next";
import moment from "moment-timezone";
import {
  EditSolarSystemDTO,
  createSystem,
  patchSystem,
  updateStatistics
} from "../api/SolarSystemAPI";
import DeleteSystemModal from "../Component/modal/DeleteSystemModal";
import TokenSelectionModal from "../Component/TokenSelectionModal";
import {SystemFormState, createFormState} from "../Component/SystemForm/types";
import GeneralTab from "../Component/SystemForm/GeneralTab";
import HardwareTab from "../Component/SystemForm/HardwareTab";
import PricingTab from "../Component/SystemForm/PricingTab";
import DisplayTab from "../Component/SystemForm/DisplayTab";
import DevicesTab from "../Component/SystemForm/DevicesTab";
import AdvancedTab from "../Component/SystemForm/AdvancedTab";
import StatusTab from "../Component/SystemForm/StatusTab";
import TagsTab from "../Component/SystemForm/TagsTab";
import AccessTab from "../Component/SystemForm/AccessTab";
import SystemFormActions from "../Component/SystemForm/SystemFormActions";

// Helper to convert empty strings to undefined for backend
const nOF = <T extends string | number>(value: T | "" | null | undefined): T | undefined => {
  if (value === "" || value === null || value === undefined) return undefined;
  return value;
};

interface editSystemProps {
  data?: EditSolarSystemDTO
}

interface TabEntry {
  key: string
  label: string
  icon?: React.ReactElement
  content: React.ReactNode
}

export default function CreateSystemView({data}: editSystemProps) {

  const {t} = useTranslation()

  const [form, setForm] = useState<SystemFormState>(() => createFormState(data))
  const [isLoading, setIsLoading] = useState(false)
  const [deleteSystemModalOpen, setDeleteSystemModalOpen] = useState(false)
  const [newSystemId, setNewSystemId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("general")

  const isTablet = useMediaQuery("(max-width:899px)")
  const isPhone = useMediaQuery("(max-width:599px)")

  const navigate = useNavigate();

  const isEdit = !!data

  const update = (patch: Partial<SystemFormState>) => {
    setForm(f => ({...f, ...patch}))
  }

  const buildDto = (): EditSolarSystemDTO => ({
    id: data?.id,
    viewData: {
      defaultDelay: form.defaultDelay,
      hideTotalConsumption: form.hideTotalConsumption,
      showGridInfo: form.showGridInfo,
      totalPricingPublicOverride: form.totalPricingPublicOverride,
      productionForTotalPricing: form.productionForTotalPricing,
      hasTemperature: form.hasTemperature,
      batteryVoltage: form.batteryVoltage,
      maxSolarVoltage: form.maxSolarVoltage,
      totalFilter: form.totalFilter,
      graphFilter: form.graphFilter
    },
    calculateCombinedValuesAfterwards: form.calculateCombinedValuesAfterwards,
    deyeSunSerialNumbers: nOF(form.deyeSunSerialNumbers),
    shortener: nOF(form.shortener),
    systemInformations: {
      name: form.systemName,
      publicName: nOF(form.publicName) as string | undefined,
      description: nOF(form.description) as string | undefined,
      buildingDate: form.buildingDate && moment.isMoment(form.buildingDate) ? form.buildingDate.tz(form.timezone).startOf('day').toISOString() : undefined,
      electricityPrice: nOF(form.electricityPrice) as number | undefined,
      electricityPriceFeedIn: nOF(form.electricityPriceFeedIn) as number | undefined,
      maxInstalledSolarPower: nOF(form.maxInstalledSolarPower) as number | undefined,
      maxInverterOutputPower: nOF(form.maxInverterOutputPower) as number | undefined,
      batteryCapacity: nOF(form.batteryCapacity) as number | undefined,
    },
    publicMode: form.publicMode,
    timezone: form.timezone,
    name: form.systemName,
    type: form.systemType,
    namings: {
      devices: form.namingsDevices,
      inputsDC: form.namingsInputsDC,
      inputsAC: form.namingsInputsAC,
      outputsDC: form.namingsOutputsDC,
      outputsAC: form.namingsOutputsAC,
      batteries: form.namingsBatteries,
      grids: form.namingsGrids
    }
  })

  const onCreate = () => {
    setIsLoading(true)
    createSystem(buildDto()).then((response) => {
      setNewSystemId(response.id!)
      setIsLoading(false)
    }).catch(_error => {
      setIsLoading(false)
    })
  }

  const onSave = () => {
    if (!data) return
    setIsLoading(true)
    patchSystem(buildDto()).then((_response) => {
      toast.success(t("common.saved_succesfull"))
      setIsLoading(false)
    }).catch(_error => {
      setIsLoading(false)
    })
  }

  const tabs: TabEntry[] = [
    {key: "general", label: t("views.create_system.tab_general"), icon: <InfoIcon/>, content: <GeneralTab values={form} update={update}/>},
    {key: "hardware", label: t("views.create_system.tab_hardware"), icon: <ElectricBoltIcon/>, content: <HardwareTab values={form} update={update}/>},
    {key: "pricing", label: t("views.create_system.tab_pricing"), icon: <PaymentsIcon/>, content: <PricingTab values={form} update={update}/>},
    {key: "display", label: t("views.create_system.tab_display"), icon: <VisibilityIcon/>, content: <DisplayTab values={form} update={update} loading={isLoading}/>},
    {key: "devices", label: t("views.create_system.tab_devices"), icon: <DevicesIcon/>, content: <DevicesTab values={form} update={update}/>},
    {key: "advanced", label: t("views.create_system.tab_advanced"), icon: <TuneIcon/>, content: <AdvancedTab values={form} update={update}/>}
  ]

  if (isEdit && data) {
    tabs.push({key: "status", label: t("views.edit_system.tab_status"), icon: <ToggleOnIcon/>, content: <StatusTab systemId={data.id!} initialStatuses={data.status?.booleans}/>})
    tabs.push({key: "tags", label: t("views.edit_system.tab_tags"), icon: <LabelIcon/>, content: <TagsTab systemId={data.id!} initialTags={data.tags}/>})
    if (data.tokens || data.managers) {
      tabs.push({key: "access", label: t("views.edit_system.tab_access"), icon: <AdminPanelSettingsIcon/>, content: <AccessTab systemId={data.id!} managers={data.managers} tokens={data.tokens}/>})
    }
  }

  return <div>
    <Tabs value={activeTab} onChange={(_e, newValue: string) => setActiveTab(newValue)} variant="scrollable" scrollButtons="auto"
      sx={{position: "sticky", top: 0, zIndex: 10, backgroundColor: "background.paper",
        ...(isTablet && {"& .MuiTab-root": {minWidth: 0, padding: "8px 10px"}, "& .MuiTab-root svg": {width: "28px", height: "28px"}}),
        ...(isPhone && {"& .MuiTab-root": {minWidth: 0, padding: "8px 8px"}, "& .MuiTab-root svg": {width: "24px", height: "24px"}})}}>
      {tabs.map(tab => <Tab key={tab.key} icon={tab.icon} label={isTablet ? undefined : tab.label} value={tab.key}/>)}
    </Tabs>

    {tabs.find(tab => tab.key === activeTab)?.content}

    <SystemFormActions
      isEdit={isEdit}
      isLoading={isLoading}
      onCreate={onCreate}
      onSave={onSave}
      onDelete={() => setDeleteSystemModalOpen(true)}
      onToDashboard={() => {
        if (data) navigate('/dd/' + data.id)
      }}
      onUpdateStatistics={() => {
        if (data?.id) {
          updateStatistics(data.id).then(() => {
            toast.info(t("views.create_system.statistic_update_message"))
          })
        }
      }}
    />

    <DeleteSystemModal systemId={data?.id ?? ""} open={deleteSystemModalOpen} onClose={() => setDeleteSystemModalOpen(false)}/>

    {/* Token Selection Modal - shown after system creation */}
    <TokenSelectionModal
      systemId={newSystemId || ""}
      open={!!newSystemId}
      onDone={() => {
        const id = newSystemId;
        setNewSystemId(null);
        if (id) navigate('/dd/' + id);
      }}
    />
  </div>
}
