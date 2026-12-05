import style from "./index.module.css";
import solocalIcon from "../../../../assets/solocalIcon.png"
import HomeIcon from '@mui/icons-material/Home';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ArticleIcon from '@mui/icons-material/Article';
import { SetStateAction, Dispatch } from "react";
import { SettingsAccessibility, SettingsApplications } from "@mui/icons-material";


const Menu = ({menuOpen, setMenuOpen, displayBars, setDisplayBars} : {
  menuOpen: boolean,
  setMenuOpen: Dispatch<SetStateAction<boolean>>
  displayBars: boolean
  setDisplayBars: Dispatch<SetStateAction<boolean>>
}
) => {

  return (
    <div className={menuOpen ? style.container : style.hidden}>
      <div className={style.icon} onClick={() => setMenuOpen(!menuOpen)}>
        <img src={solocalIcon} alt="Icon" />
      </div>
      <div className={style.verticalContainer}>
        <button className={style.active}>
        <HomeIcon />
        </button>
        <button className={style.inactive}>
          <DashboardIcon />
        </button>
        <button className={style.inactive}>
          <ArticleIcon />
        </button>
        <button className={style.setting} onClick={() => setDisplayBars(!displayBars)}>
          <SettingsAccessibility />
        </button>
        
      </div>
    </div>
  )
}

export default Menu;