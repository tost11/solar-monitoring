import Graph from "../Graph";
import Tiles from "../Tiles";
import Status from "../Status";
import SunnyTimer from "./SunnyTimer";
import style from "./index.module.css";
import Groundlevel from "../Groundlevel";
import clouds from "../../../../assets/overcast.png";
import sunsetIcon from "../../../../assets/sunset.png";
import SettingsIcon from '@mui/icons-material/Settings';
import sunriseIcon from "../../../../assets/sunrise.png";
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import {dataset2} from "../Graph/data";

import { useEffect, useRef, useState } from "react";
import { handleDataAndClasses } from "../../../../utils/handleDataAndClasses/handleDataAndClasses";
import { getAllGraphData, GraphDataDTO } from "../../../../api/GraphAPI";


const DURATION = 300_000; // 2,5 min 

const Visualisation = ({displayBars, graphData} : {
  displayBars: boolean;
  graphData: GraphDataDTO | null;
}) => {

  const [elapsed, setElapsed] = useState(0.1);
  const previousElapsed = useRef(0);
  const [testGraphData, setTestGraphData] = useState<Array<any>>([]);

  let test: any[] = [];

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = new Date();
      const timestamp = new Date("2026-12-4-11:22");
      //console.log(new Date().getSeconds())
      const start = new Date("2026-12-4-8:13").getTime();
      const end = new Date("2026-12-4-16:53").getTime();
      const elapsedTime = (Date.now() - start) % (end-start);
      setElapsed(elapsedTime / (end-start));
      console.log(now.getSeconds());
    }, 1000);

    const reload = window.setInterval(() => {
      window.location.reload();
    }, 15 * 60 * 1000);
    return () => window.clearInterval(interval);
    return () => window.clearInterval(reload);
  }, []);   

  
  /* useEffect(() => {
    handleDataAndClasses(previousElapsed, elapsed, setGraph)
    previousElapsed.current = elapsed; 
  }, [elapsed]);  */
  
  return (
    <div className={style.container}>
      <div className={style.containerLeft}>
        <div className={style.visualisation}>
          <Status elapsed={elapsed} isOnline={graphData?.isOnline ? graphData.isOnline : false}/>
          <div className={style.skybox}>
            {/* <img src={clouds} className={style.cloud} alt="wolken" /> */}
            <SunnyTimer elapsed={elapsed} />
            <div className={style.horizon}></div>
            <div className={style.times}>
              <div>
                <img src={sunriseIcon} alt="sunrise" />
                <span>8:13</span>
              </div>
              <div>
                <img src={sunsetIcon} alt="sunrise" />
                <span>16:53</span>
              </div>
            </div>
          </div>
          <Groundlevel 
            displayBars={displayBars}
            graphData={graphData}
          />
      <div className={style.underground}>
        <div className={style.conveyor}>
          <div className={style.belt}></div>
          <div className={style.static}>
            <SettingsIcon id="cogwheel"/>
          </div>
          <div className={style.dynamic}>
            <FilterAltIcon id="filter"/>
          </div>
        </div>
      </div> 
          <div id="energyBall" className={style.hidden}></div>
          <Graph data={graphData?.data}/>
        </div>
      </div>
      <div className={style.containerRight}>
       <Tiles target={graphData?.totalData.producedKWH ? Math.floor((Math.floor(graphData.totalData.producedKWH) * 1000 * 0.85) / 15) : 0} duration={3500}/>
      </div>
    </div>
  )
}

export default Visualisation;