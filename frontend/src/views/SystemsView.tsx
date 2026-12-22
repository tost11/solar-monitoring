import React, {useCallback, useContext, useEffect, useRef, useState} from "react";
import {
  findTagsById,
  searchSystems,
  SolarSystemListDTO,
  SolarSystemSearchParams,
  SolarSystemType
} from "../api/SolarSystemAPI";
import SystemAccordion from "../Component/Accordions/SystemAccordion";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Link from "@mui/material/Link";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import {useNavigate, useSearchParams} from "react-router-dom";
import {UserContext} from "../context/UserContext";
import TagModal from "../Component/TagModal";
import {TagDTO} from "../api/UserAPIFunctions";
import TagView from "../Component/TagView";
import SolarSystemTypeSelect from "../Component/SolarSystemTypeSelect";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {useTranslation} from "react-i18next";
import {usePaginationState} from "../hooks/usePaginationState";
import SortControls, {SortField} from "../Component/SortControls";
import PaginatedList from "../Component/PaginatedList";

const crateNavigationParams = (map:Map<string,string>)=>{
  let ret = ""
  map.forEach((v,k)=>{
    if(ret.length != 0){
      ret += "&"
    }
    if(v != undefined){
      ret += "sys="+v
    }else{
      ret += "sys="+k
    }
  })
  return ret;
}

export interface RenderSearchParamsPropsInitData{
  public?: boolean,
  name?: string,
  tags: TagDTO[],
  type?: SolarSystemType
}

interface RenderSearchParamsProps {
  onFilterChange:(searchParams:SolarSystemSearchParams)=>void
  initData: RenderSearchParamsPropsInitData
}

function RenderSearchParams({onFilterChange,initData}:RenderSearchParamsProps){

  const { t } = useTranslation();

  const login = useContext(UserContext)
  const [open,setOpen] = useState(false)
  const [tags,setTags] = useState<TagDTO[]>(initData.tags)
  const [name, setName] = useState(initData.name)
  const [type, setType] = useState(initData.type ? SolarSystemType[initData.type] : undefined)
  const [isPublic, setIsPublic] = useState(initData.public)
  const nameTimeoutRef = useRef<ReturnType<typeof setTimeout>|undefined>(undefined)

  const navigate = useNavigate()

  const applyFilters = (nextTags:TagDTO[], nextName:string|undefined, nextType:SolarSystemType|undefined, nextIsPublic:boolean|undefined)=>{

    let searches = [];
    if(nextTags.length > 0){
      searches.push("tag=" + nextTags.map(t=>t.id).reduce((pre, next)=>pre + ',' + next))
    }
    if(nextName && nextName.length >= 3){
      searches.push("name=" + nextName)
    }
    if(nextType){
      searches.push("type=" + nextType)
    }
    if(nextIsPublic){
      searches.push("public=" + (nextIsPublic?"1":"0"))
    }

    navigate({
      pathname: window.location.pathname,
      search: searches.length >0 ? "?"+searches.reduce((pre, next)=>pre + '&' + next): ""
    }, {replace: true})

    onFilterChange({
      public: login ? nextIsPublic : true,
      name: nextName,
      type: nextType,
      tags: nextTags.length === 0 ? undefined : nextTags.map(t=>t.id)
    })
  }

  const handleNameChange = (nextName:string|undefined)=>{
    setName(nextName)
    if(nameTimeoutRef.current !== undefined){
      clearTimeout(nameTimeoutRef.current)
    }
    if(nextName == undefined || nextName.length >= 3){
      nameTimeoutRef.current = setTimeout(()=>applyFilters(tags, nextName, type, isPublic),500)
    }
  }

  useEffect(() => {
    return () => {
      if(nameTimeoutRef.current !== undefined){
        clearTimeout(nameTimeoutRef.current)
      }
    }
  }, [])

  const addTagToTags = (tag:TagDTO)=>{
    let newData = [...tags]
    newData.push(tag);
    setTags(newData);
    applyFilters(newData, name, type, isPublic)
  }

  const handleTypeChange = (nextType?:SolarSystemType)=>{
    setType(nextType)
    applyFilters(tags, name, nextType, isPublic)
  }

  const handlePublicChange = (nextIsPublic:boolean)=>{
    setIsPublic(nextIsPublic)
    applyFilters(tags, name, type, nextIsPublic)
  }

  const deleteTagFromSystem = (tag:TagDTO)=>{
      let newTags = []
      for (let t of tags) {
        if(t.id !== tag.id){
          newTags.push(t);
        }
      }
      setTags(newTags);
      applyFilters(newTags, name, type, isPublic)
  }

  const getNumActiveFilters = ()=>{
    let num = 0;
    if(isPublic === true){
      num++;
    }
    if(name && name.length > 0){
      num++;
    }
    if(type){
      num++;
    }
    if(tags && tags.length > 0){
      num++;
    }
    return num;
  }

  return <>
    <TagModal currentTags={[]} addTag={addTagToTags} onClose={()=>setOpen(false)} open={open}/>
    <Accordion style={{backgroundColor:"floralwhite",marginTop:"10px"}}>
      <AccordionSummary
        expandIcon={<ExpandMoreIcon/>}
        aria-controls="panel1a-content"
        id="panel1a-header"
      >
        <div style={{padding: "20px", paddingBottom: "0px", paddingTop: "0px", fontSize: "25px"}}>{t("views.systems_list.search_filters")} ({t("common.active")} {""+getNumActiveFilters()})</div>
      </AccordionSummary>
      <AccordionDetails>
        <div className="defaultFlex" style={{padding: "10px", paddingTop: "0px"}}>
          <div className="searchParamField">
            <span className="searchParamFieldFirst">{t("common.name")}</span>
            <div className="searchParamFieldSecond"><TextField helperText={(name?.length ?? 0) < 3 ? "search term to short":undefined} error={(name?.length ?? 0) < 3} value={name || ""} onChange={(ev)=>handleNameChange(ev.target.value.length > 0 ? ev.target.value : undefined)} variant="outlined"/></div>
          </div>
          <div className="searchParamField">
            <span className="searchParamFieldFirst">{t("views.systems_list.system_type")}</span>
            <div className="searchParamFieldSecond"><SolarSystemTypeSelect preferredWidth="185px" fontSize="large" setSelected={handleTypeChange} selected={type} renderClear/></div>
          </div>
          {login && <div className="searchParamField">
            <span className="searchParamFieldFirst">{t("common.public")}</span>
            <div className="searchParamFieldSecond"><Switch checked={isPublic} onClick={()=>handlePublicChange(!isPublic)}/></div>
          </div>}
          <div className="searchParamField">
            <span className="searchParamFieldFirst">{t("common.tags")}<Link style={{marginLeft:"5px",cursor:"pointer"}} underline="none" onClick={()=>setOpen(true)}>{t("views.systems_list.add_tag")}</Link></span>
            <div className="searchParamFieldSecond"><TagView tags={tags} onDelete={deleteTagFromSystem} showDelete/></div>
          </div>
        </div>
      </AccordionDetails>
    </Accordion>
  </>
}

export default function SystemsView() {

  const { t } = useTranslation();

  const [data, setData] = useState<SolarSystemListDTO[]|undefined>(undefined)
  const [compareMap, setCompareMap] = useState(new Map<string,string>())

  const [searchParams] = useSearchParams()

  const navigate = useNavigate();

  const [paginationState, paginationActions] = usePaginationState({
    defaultPage: 0,
    defaultSize: 15,
    defaultSortBy: "creationDate",
    defaultSortOrder: "asc",
    allowedSizes: [5, 10, 15, 20, 25, 30],
    allowedSortFields: ["name", "creationDate", "buildingDate"],
  });

  const sortFields: SortField[] = [
    { value: "name", label: t("common.name") },
    { value: "creationDate", label: t("common.creation_date") },
    { value: "buildingDate", label: t("common.building_date") },
  ];

  const {setTotalElements, setTotalPages} = paginationActions

  const reloadSystems = useCallback((params:SolarSystemSearchParams) => {
    searchSystems({
      ...params,
      page: paginationState.page,
      size: paginationState.size,
      sortBy: paginationState.sortBy,
      sortOrder: paginationState.sortOrder,
    }).then((res) => {
      setData(res.content);
      setCompareMap(new Map<string,string>());
      setTotalElements(res.totalElements);
      setTotalPages(res.totalPages);
    })
  }, [paginationState.page, paginationState.size, paginationState.sortBy, paginationState.sortOrder, setTotalElements, setTotalPages])

  const buildInitData = (sp:URLSearchParams) => {
    return {
      public: sp.get("public") === "1",
      name: sp.get("name"),
      type: sp.get("type") ? SolarSystemType[sp.get("type") as keyof typeof SolarSystemType] : undefined,
      tags: []
    } as RenderSearchParamsPropsInitData
  }

  const [initData, setInitData] = useState<RenderSearchParamsPropsInitData>(() => buildInitData(searchParams))
  const [currentFilters, setCurrentFilters] = useState<SolarSystemSearchParams>(() => {
    const d = buildInitData(searchParams)
    return {
      public: d.public,
      name: d.name,
      type: d.type,
      tags: d.tags.map(t=>t.id)
    }
  })

  const [tagsReady, setTagsReady] = useState(() => searchParams.getAll("tag").length === 0)

  const tagsFetchedRef = useRef(false)
  useEffect(() => {
    if(tagsFetchedRef.current){
      return
    }
    tagsFetchedRef.current = true
    const ids = searchParams.getAll("tag")
    if (ids.length > 0) {
      findTagsById(ids).then(res=>{
        setInitData(prev => prev ? {...prev, tags: res} : prev)
        setCurrentFilters(prev => prev ? {...prev, tags: res.map(t=>t.id)} : prev)
        setTagsReady(true)
      })
    }
  }, [searchParams, setInitData, setCurrentFilters]);

  useEffect(() => {
    if(tagsReady){
      reloadSystems(currentFilters)
    }
  }, [currentFilters, reloadSystems, tagsReady]);

  return <div>
    {initData && tagsReady && data ? <>
      <RenderSearchParams initData={initData} onFilterChange={(filters) => {
        setCurrentFilters(filters);
        if (paginationState.page !== 0) {
          paginationActions.setPage(0);
        }
      }}/>

      <SortControls
        sortBy={paginationState.sortBy}
        sortOrder={paginationState.sortOrder}
        onSortChange={paginationActions.handleSortChange}
        allowedFields={sortFields}
      />

      {data.length > 0 || paginationState.totalElements > 0 ? <>
        <PaginatedList
          items={data}
          totalElements={paginationState.totalElements}
          page={paginationState.page}
          size={paginationState.size}
          onPageChange={paginationActions.handlePageChange}
          onSizeChange={paginationActions.handleSizeChange}
          renderItem={(e) => (
            <div style={{marginTop: "7px"}}>
              <SystemAccordion isInCompareList={compareMap.has(e.id)} system={e} setInCompareList={sel=>{
                if(sel) {
                  let v = new Map(compareMap)
                  v.set(e.id,e.shortener);
                  setCompareMap(v)
                }else {
                  let v = new Map(compareMap)
                  v.delete(e.id)
                  setCompareMap(v)
                }
              }}/>
            </div>
          )}
        />
          <br/>
          {compareMap.size} {t("views.systems_list.selected")}<br/>
            <Button disabled={compareMap.size<2} variant="contained" style={{marginTop: "20px"}} onClick={()=>{
            navigate("/compare?"+crateNavigationParams(compareMap))
          }}>{t("views.systems_list.compare")}</Button>
        </>:
        <div style={{marginTop:"10px"}}>
          {t("views.systems_list.no_systems")}
        </div>
      }
    </>:
    <>
      {t("common.loading.system")} <CircularProgress/>
    </>}
  </div>
}

