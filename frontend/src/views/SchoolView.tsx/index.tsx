import { useState, useEffect } from "react";
import Header from "./components/Header";
import Menu from "./components/Menu";
import Quiz from "./components/Quiz";
import Visualisation from "./components/Visualisation";
import style from "./index.module.css";
import { getSystemInfo, SystemInformationsDTO } from "../../api/SolarSystemAPI";
import { getAllGraphData, GraphDataDTO } from "../../api/GraphAPI";
import Logo0 from "../../assets/Logo0.jpg";
import Logo1 from "../../assets/Logo1.jpg";
import Logo2 from "../../assets/Logo2.jpg";
import Logo3 from "../../assets/solocalIcon.png";
const SchoolView = () => {
  const [graphData, setGraphData] = useState<GraphDataDTO | null>(null);
  const [systemInfo, setSystemInfo] = useState<SystemInformationsDTO | null>(null);
  const [menuOpen, setMenuOpen] = useState(true);
  const [displayBars, setDisplayBars] = useState(false);
  const today = new Date();
  const start = new Date("" + today.getFullYear() + "-" + (today.getMonth() + 1) + "-" + today.getDate() + "-" + "06:00:00");
  //console.log("--- ", start, start.getTime()); 
  
 useEffect(() => {
    getSystemInfo("6b06cd32ed9aca329d3f3791").then((info) => {
      console.log("System info: ", info);
    }).catch((err) => {
      console.error("Error fetching system info: ", err);
    });
    getAllGraphData("6b06cd32ed9aca329d3f3791", 1795593000000, 1795631158260/* new Date().getTime() */).then((data) => {
      setGraphData(data);
      console.log(data);
      //console.log(now, "graphdata: ", data);
    }).catch((err) => {
      console.log("Error fetching Graph Data: ", err);
    })
  }, []); 

if (graphData === null) { return (
  <div>
    ... Loading
  </div>
)} 

  return (
    <div className={style.page}>
      <Menu
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen} 
        displayBars={displayBars} 
        setDisplayBars={setDisplayBars} 
      />
      <div className={style.verticalContainer}>
        <Header 
          schoolname={systemInfo?.name}
          menuOpen={menuOpen} 
          setMenuOpen={setMenuOpen} 
        />
        <div className={style.horizontalContainer}>
          <Visualisation 
            displayBars={displayBars} 
            graphData={graphData}
          />
          <Quiz />
        </div>
        <div className={style.footer}>
          <div className={style.container}>
            <span>Ein Projekt der Stadt </span>
            <img className={style.logo0} src={Logo0} alt="Kassel"></img>
          </div>
          <div className={style.divider}></div>
          <div className={style.container}>
            <span>Gefördert durch:</span>
            <img className={style.logo2} src={Logo2} alt="Clever fürs Klima"></img>
          </div>
          <div className={style.divider}></div>
          <div className={style.container}>
            <span>Gefördert durch:</span>
            <img className={style.logo1} src={Logo1} alt="Bundesministerium fürUmwelt, Klimaschutz, Naturschutz und nukleare Sicherheit"></img>
          </div>
          <div className={style.divider}></div>
          <div className={style.container}>
            <span>Erstellt durch:</span>
            <img className={style.logo3} src={Logo3} alt="Solocal Energy"></img>
          </div>
        </div>
        
      </div>
    </div>
  )

}

export default SchoolView;