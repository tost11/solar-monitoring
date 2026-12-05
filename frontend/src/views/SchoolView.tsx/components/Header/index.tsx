import { Dispatch, SetStateAction } from "react";
import style from "./index.module.css";
import solocalIcon from "../../../../assets/solocalIcon.png"

const Header = ({schoolname, menuOpen, setMenuOpen}:
  {
    schoolname: string | undefined 
    menuOpen: boolean,
    setMenuOpen: Dispatch<SetStateAction<boolean>>
}) => {

  return (
    <div className={style.container}>
      {!menuOpen && 
        (
          <div className={style.icon} onClick={() => setMenuOpen(!menuOpen)}>
            <img src={solocalIcon} alt="Icon" />
          </div>
        )
      }
      <span>PV-Visualisierung {schoolname}</span>
    </div>
  )
}

export default Header;