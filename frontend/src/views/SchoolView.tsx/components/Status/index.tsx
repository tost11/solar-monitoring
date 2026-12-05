import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { Sunny } from '@mui/icons-material';
import { Wifi } from '@mui/icons-material';
import { WifiOff } from '@mui/icons-material';
import RefreshIcon from '@mui/icons-material/Refresh';
import style from "./index.module.css";

const Status = ({elapsed, isOnline}:{
  elapsed: number,
  isOnline: boolean,
}) => {
  const date = new Date();
  const hh = date.getHours() < 10 ? "0" + date.getHours() : date.getHours();
  const mm = date.getMinutes() < 10 ? "0" + date.getMinutes() : date.getMinutes();
  const ss = date.getSeconds() < 10 ? "0" + date.getSeconds() : date.getSeconds();
  
  let temp0 = 4 - parseInt(mm+"") % 5;
  let temp1 = 59 - parseInt(ss+"");
  let temp2 = temp1 < 10 ? "0" + temp1 : temp1
  const remaining = temp0 + ":" +  temp2;

  return (
    <div className={style.container}>
      <div className={style.status}>
        <span>Status:</span>
        {isOnline ? <Wifi className={style.online}/> : <WifiOff className={style.offline}/>}
      </div>
      <div className={style.divider} />
      <div className={style.time}>
        <AccessTimeIcon />
        <span>{hh + ":" + mm + ":" + ss}</span>
      </div>
      <div className={style.divider} />
      <div className={style.refresh}>
        <RefreshIcon />
        <span>{remaining}</span>
      </div>
      <div className={style.divider} />
      <div className={style.debug}>
        <Sunny />
        <span>{elapsed.toFixed(3)}</span>
      </div>
    </div>
  )
}

export default Status;