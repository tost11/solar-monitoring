import style from "./index.module.css";
import powerlineIcon from "../../../../assets/powerline.png";
import solarPanelIcon from "../../../../assets/solarPanel.png";
import lightBulbIcon from "../../../../assets/lightBulb.png";
import school from "../../../../assets/finalSchool.svg";
import { PieChart } from '@mui/x-charts/PieChart';
import { GraphDataDTO } from "../../../../api/GraphAPI";

const Groundlevel = ({ displayBars, graphData }: {
  displayBars: boolean,
  graphData: GraphDataDTO | null
}) => {

  const changeWatts = (value:number | undefined) => {
    if (value === undefined) {
      return 0;
    } 

    value /= 1000;

    let result = value.toFixed(2);
    result.replace(".",",");
    return result
  }

  const calculatePercentage = (value: number | undefined, reference: number) => {
    if (value === undefined) {
      return 0;
    }
   // console.log(value, (100/113), "*", value, "=", (100 / 113) * value)
    return (100 / reference) * (value / 1000)
  }

  const calculateComparison = (generation: number | undefined, consumption: number | undefined) => {
    if (generation === undefined || consumption === undefined) {
      return [100, 100];
    }


  }

  return (
    <div className={style.groundlevel}>
      <img className={style.school} src={school} alt="School" />
      <div className={style.charts} >
        <div className={style.chart}>
          <div className={style.chartBorder}>
            <div className={style.chartPercentage1}>
              <span>{Math.round(calculatePercentage(graphData?.currentValues?.outputWatt, 113))}%</span>
            </div>
            <PieChart
              series={[
                {
                  innerRadius: 20,
                  outerRadius: 45,
                  data: [
                    { id: 0, value: calculatePercentage(graphData?.currentValues?.outputWatt, 113), label: 'current', color: '#ffb422' },
                    { id: 1, label: 'empty', value: 100 - calculatePercentage(graphData?.currentValues?.outputWatt, 113), color: '#fff' },
                  ],
                },   
              ]}
              hideLegend={true}
              width={90}
              height={90}
            />
          </div>
          <span className={style.chartLegend}>Erzeugung: {changeWatts(graphData?.currentValues?.outputWatt)} kW</span>
        </div>
        <div className={style.chart}>
          <div className={style.chartBorder}>
            <div className={style.chartPercentage2}>
              <span>{Math.round(calculatePercentage(graphData?.currentValues?.gridWatt, 50))}%</span>
            </div>
            <PieChart
              series={[
                {
                  innerRadius: 35,
                  outerRadius: 70,
                  data: [
                    { label: 'current', value: calculatePercentage(graphData?.currentValues?.gridWatt, 50), color: '#4254fb' },
                    { label: 'empty', value: 100 - calculatePercentage(graphData?.currentValues?.gridWatt, 50), color: '#fff' },
                  ],  
                }
              ]}
              width={140}
              height= {140}
              hideLegend={true}
          />
          </div>
          <div className={style.multilineLegend}>
            <span className={style.chartLegend}>benötigte Leistung:</span>
            <span className={style.chartLegend}>{changeWatts(graphData?.currentValues?.gridWatt)} kW</span>
          </div>
          
        </div>
      </div> 

      {displayBars ?
        <>
          <img className={style.labelPowerGeneration} src={solarPanelIcon} alt="solarpanel"/>
          <div className={style.powerGeneration}>
            <div className={style.powerBar}></div>
          </div>
        </> :
        <div className={style.placeholderBarVertical}></div>}
      {displayBars ?
        <>
          <img className={style.labelPowerUsage} src={lightBulbIcon} alt="lightbulb"/>
          <div className={style.powerUsage}>
            <div className={style.powerBar}></div>
          </div>
        </> :
        <div className={style.placeholderBarVertical}></div>}
        {displayBars ?
        <>
          <div className={style.labelPowerGrid}>
            <span>Einspeisung</span>
            <img src={powerlineIcon} alt="powerline"/>
            <span>Bezug</span>
          </div>
          <div className={style.powerGrid}>
            <div className={style.powerBar}></div>
          </div>
        </> :
        <div className={style.placeholderBarHorizontal}></div>}
      <div className={style.powerCable}></div>
      <div className={style.powerDot}></div>
      <div className={style.powerCable2}></div>
      <div className={style.powerDot2}></div>
      <div className={style.powerLine}>
        <img src={powerlineIcon} alt="powerline" />
      </div>

    </div>
  )
}

export default Groundlevel;