import style from "./index.module.css";

const Quiz = () => {
  

  return (
    <div className={style.container}>
      <div className={style.heading}>
        <div className={style.text}>
          <span>Quiz der Woche #24</span>
        </div>
        <div className={style.timer}>
          
          <span>Auflösung: 11.12. 12:30</span>
        </div>
      </div>
      <div className={style.question}>
        Welche Reihenfolge beschreibt den typischen Weg vom Solarmodul zum Haushaltsgerät?      
      </div>
      <div className={style.answers}>
        <div className={style.leftCol}>
          <span>{"Solarmodul > Wechselrichter > Verbraucher"}</span>
          <span>{"Solarmodul > Batterie > Verbraucher"}</span>
        </div>
        <div className={style.rightCol}>
          <span>{"Wechselrichter > Solarmodul > Verbraucher"}</span>
          <span>{"Solarmodul > Stromzähler > Verbraucher"}</span>
        </div>
      </div>
      <div className={style.lastAnswer}>
        <span>Antwort für Quiz #23</span>
        <div className={style.question}>Wie viele der 6,3 Mio. Solaranlagen in DE sind Balkonkraftwerke? </div>
        <div className={style.answer}>
          {"Von den Solaranlagen in Deutschland sind 1,52 Mio. Balkonkraftwerke (auch Steckersolargeräte genannt). Ein Balkonkraftwerk ist eine kleine Photovoltaikanlage, die Sonnenlicht in Haushaltsstrom umwandelt und diesen direkt über eine Steckdose in das häusliche Stromnetz einspeist."}
        </div>
      </div>
    </div>
  )
}

export default Quiz;