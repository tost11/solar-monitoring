import style from "./index.module.css";
import qrImage from "../../../../assets/qrCodeRounded.png";
import schoolImage from "../../../../assets/pv-anlage.png";
import charginImage from "../../../../assets/smartphone.png";
import { useState, useEffect } from "react";

type CounterProps = {
  target: number;
  duration?: number;
};

const Tiles = ({
  target,
  duration = 1200,
  
}: CounterProps) => {

  const [count, setCount] = useState(0);

  useEffect(() => {
    let animationFrame: number;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const progress = Math.min(
        (currentTime - startTime) / duration,
        1
      );

      setCount(Math.floor(progress * target));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [target, duration]);

  return (
    <div className={style.tiles}>
      <div className={style.center}>
      <div className={style.border}>
        <img className={style.tilesImg} src={schoolImage} alt="bild der schule" />
      </div>
      <span>113,48 kWp</span>
      </div>
      <div className={style.border}>
        <img className={style.tilesImg} src={qrImage} alt="qrcode"></img>
      </div>
      <div>
        <div className={style.transferRate}>
          <span>Die heute durch die</span>
          <span>PV-Anlage erzeugte</span>
          <span>Strommenge</span>
          <span>entspricht:</span>
          <div>
            <span>{count} x </span>
            <img className={style.transferRateImg} src={charginImage} alt="handy akku laden" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Tiles;