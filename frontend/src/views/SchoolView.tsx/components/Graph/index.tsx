
import { ChartsContainer } from '@mui/x-charts';
import { ChartsXAxis } from '@mui/x-charts';
import { ChartsYAxis } from '@mui/x-charts';
import { ChartsGrid } from '@mui/x-charts';
import { LinePlot } from '@mui/x-charts';
import { ScatterPlot } from '@mui/x-charts';
import { ChartsTooltip } from '@mui/x-charts';
import { ChartsReferenceLine } from '@mui/x-charts';

import style from "./index.module.css";
import BoltIcon from '@mui/icons-material/Bolt';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import {dataset} from "./data";
import { useEffect, useState } from 'react';

/**
 * Creates a custom muiX chart-composition with a scatterplot for the current data and a lineplot for yesterdaysdata. 
 */
export default function Graph({data} : {
  data: any[] | undefined
}) {
  type test = { time: number, gestern: number | null, heute: number | null }

  const [cleanData, setCleanData] = useState<Array<test>>(dataset)
  const [finalData, setFinalData] = useState<Array<test>>(dataset);
  const now = new Date();

  function mapEnergyData(inputData: any, target = "heute") {
      if (!["heute", "gestern"].includes(target)) {
          throw new Error('target muss "heute" oder "gestern" sein.');
      }

      const dataset = Array.from({ length: 25 }, (_, i) => ({
          time: 360 + i * 30,
          gestern: null,
          heute: null
      }));

      const groupedData = new Map();

      for (const entry of inputData) {
          if (entry.time == null || entry.GridWatt == null) {
              continue;
          }

          const date = new Date(entry.time);
          const minutes = date.getHours() * 60 + date.getMinutes();

          const slot = Math.floor(minutes / 30) * 30;

          if (slot < 360 || slot > 1080) {
              continue;
          }

          const duration = entry.Duration ?? 300;

          const kWh = (entry.GridWatt * duration) / 3600000;

          if (!groupedData.has(slot)) {
              groupedData.set(slot, 0);
          }

          groupedData.set(
              slot,
              groupedData.get(slot) + kWh
          );
      }

      // Werte gerundet übertragen
      for (const [time, value] of groupedData) {
          const targetEntry = dataset.find(
              entry => entry.time === time
          );

          if (targetEntry) {
            //@ts-ignore
              targetEntry[target] = Math.round(value);
          }
      }

      // Einträge anhand des heutigen Wertes aufteilen
      const result = [];

      for (const entry of dataset) {
          const count = entry.heute ?? 1;

          for (let i = 0; i < count; i++) {
              result.push({
                  time: entry.time,
                  gestern: entry.gestern,
                  heute: entry.heute === null
                      ? null
                      : entry.heute - i
              });
          }
      }

      return result;
  }

  useEffect(() => {
    console.log("cleaning data")
    if(data === undefined) {
      console.log("abort, no data available")
    } else {
    setCleanData(mapEnergyData(data, "heute"));
      const timestamp = new Date("2026-12-4-11:22");
      const res = cleanData.findIndex(f => f.time >= timestamp.getHours() * 60 + timestamp.getMinutes())
      console.log("writing data", res, cleanData.slice(0, res));
      setFinalData(cleanData.slice(0, res))
    }
  }, [])

// calculate gridpositions based on given timeslots for full and half hours
const times = Array.from(new Set(cleanData.map(d => d.time)));
const gridPositions = times
  .sort((a, b) => a - b)
  .slice(1)
  .map((time, i, arr) => {
    return (times[i] + time) / 2;
  });

  return (
    <div className={style.container}>
      <ChartsContainer
        dataset={finalData}
        height={200}
        width={800}
        
        xAxis={[
          {
            id: 'time',
            scaleType: 'linear',
            dataKey: 'time',
            min: 300,
            max: 1120,
            tickNumber: 30,
            valueFormatter: (value: number) =>
              String(value / 60).includes(".")
                ? ""
                : String(value / 60) + ":00",
          },
        ]}
        yAxis={[
          {
            id: 'value',
            min: 0,
            max: 15,
            tickNumber: 5,
          },
        ]}
        series={[
          {
            type: 'line',
            dataKey: 'gestern',
            label: 'gestern',
            xAxisId: 'time',
            yAxisId: 'value',
            color: '#2bffe3',
          },
          {
            type: 'scatter',
            datasetKeys: {
              x: 'time',
              y: 'heute',
            },
            label: 'heute',
            xAxisId: 'time',
            yAxisId: 'value',
            color: '#ffb422',
            markerSize: 4,
          },
        ]}
      >
        <LinePlot />
        <ChartsGrid vertical={false} />
        {gridPositions.map((position) => (
          <ChartsReferenceLine
            key={position}
            x={position}
            lineStyle={{ stroke: '#ddd', strokeWidth: 1 }}
          />
        ))}
        <ScatterPlot />
        <ChartsXAxis axisId="time" />
        <ChartsYAxis axisId="value" />
        <ChartsTooltip />
      </ChartsContainer>
      <div className={style.yAxisLabel}>
        <BoltIcon />
        <span>kWh</span>
      </div>
      <AccessTimeIcon className={style.xAxisLabel}/>
      <div className={style.legend} >
        <span className={style.title}>Legende:</span>
          <div className={style.row}>
            <span>Energieertrag heute:</span>
            <span className={style.ball}></span>
            <span>= 1kWh</span>
          </div>
          <div className={style.row}>
            <span>Energieertrag gestern:</span>
            <span className={style.line}></span>
            <span></span>
          </div>
        </div>
    </div>
  );
}

function setTestGraphData(arg0: ({ time: number; gestern: number; heute: null; } | { time: number; gestern: number; heute: number; })[]) {
  throw new Error('Function not implemented.');
}
