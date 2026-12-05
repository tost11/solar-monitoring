import filterAnimation from "./filterAnimation.module.css";
import cogwheelAnimation from "./cogwheelAnimation.module.css";
import energyBallAnimation from "./energyBallAnimation.module.css"
import { Dispatch, RefObject, SetStateAction } from "react";

export const handleDataAndClasses = (previousElapsed: RefObject<number>, elapsed: number, setGraph: Dispatch<SetStateAction<Array<number>>>) => {
    const updateData = (data: Array<number>) => {

    setTimeout(() => { 
      setGraph(data);
    }, 4000);

  }
  //1,1,1,2,2,2,1,2,3,3,4, 4, 5, 4, 3, 4, 3, 2, 1, 1, 1, 1, 1, 1, 1
  
  if (elapsed > 0 && elapsed < 0.01) {
      updateClasses(0);
      updateData([1]);
    } else if (previousElapsed.current < 0.04 && elapsed >= 0.04) {
      updateClasses(1);
      updateData([1,1]);
    } else if (previousElapsed.current < 0.08 && elapsed >= 0.08) {
      updateClasses(2);
      updateData([1,1,1]);
    } else if (previousElapsed.current < 0.16 && elapsed >= 0.1) {
      updateClasses(3);
      updateData([1,1,1,2]);
    } else if (previousElapsed.current < 0.2 && elapsed >= 0.2) {
      updateClasses(4);
      updateData([1,1,1,2,2]);
    } else if (previousElapsed.current < 0.24 && elapsed >= 0.24) {
      updateClasses(5);
      updateData([1,1,1,2,2,2]);
    } else if (previousElapsed.current < 0.28 && elapsed >= 0.28) {
      updateClasses(6);
      updateData([1,1,1,2,2,2,1]);
    } else if (previousElapsed.current < 0.32 && elapsed >= 0.32) {
      updateClasses(7);
      updateData([1,1,1,2,2,2,1,2]);
    } else if (previousElapsed.current < 0.36 && elapsed >= 0.36) {
      updateClasses(8);
      updateData([1,1,1,2,2,2,1,2,3]);
    } else if (previousElapsed.current < 0.4 && elapsed >= 0.4) {
      updateClasses(9);
      updateData([1,1,1,2,2,2,1,2,3,3]);
    } else if (previousElapsed.current < 0.42 && elapsed >= 0.42) {
      updateClasses(10);
      updateData([1,1,1,2,2,2,1,2,3,3,4]);//!
    } else if (previousElapsed.current < 0.44 && elapsed >= 0.44) {
      updateClasses(11);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4]);
    } else if (previousElapsed.current < 0.48 && elapsed >= 0.48) {
      updateClasses(12);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5]);
    } else if (previousElapsed.current < 0.52 && elapsed >= 0.52) {
      updateClasses(13);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5,4]);
    } else if (previousElapsed.current < 0.56 && elapsed >= 0.56) {
      updateClasses(14);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5,4,3]);
    } else if (previousElapsed.current < 0.6 && elapsed >= 0.6) {
      updateClasses(15);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5,4,3,4]);
    } else if (previousElapsed.current < 0.64 && elapsed >= 0.64) {
      updateClasses(16);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5,4,3,4,3]);
    } else if (previousElapsed.current < 0.68 && elapsed >= 0.68) {
      updateClasses(17);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5,4,3,4,3,2]);
    } else if (previousElapsed.current < 0.72 && elapsed >= 0.72) {
      updateClasses(18);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5,4,3,4,3,2,1]);
    } else if (previousElapsed.current < 0.76 && elapsed >= 0.76) {
      updateClasses(19);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5,4,3,4,3,2,1,1]);
    } else if (previousElapsed.current < 0.8 && elapsed >= 0.8) {
      updateClasses(20);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5,4,3,4,3,2,1,1,1]);
    } else if (previousElapsed.current < 0.84 && elapsed >= 0.84) {
      updateClasses(21);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5,4,3,4,3,2,1,1,1,1]);
    }
     else if (previousElapsed.current < 0.84 && elapsed >= 0.84) {
      updateClasses(22);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5,4,3,4,3,2,1,1,1,1,1]);
    } else if (previousElapsed.current < 0.88 && elapsed >= 0.88) {
      updateClasses(23);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5,4,3,4,3,2,1,1,1,1,1,1]);
    } else if (previousElapsed.current < 0.92 && elapsed >= 0.92) {
      updateClasses(24);
      updateData([1,1,1,2,2,2,1,2,3,3,4,4,5,4,3,4,3,2,1,1,1,1,1,1,1]);
    }
}

 const updateClasses = (temp: number) => {
    const filter = document.getElementById("filter");
    const cogwheel = document.getElementById("cogwheel");
    const energyBall = document.getElementById("energyBall");
    if (!filter || !cogwheel || !energyBall){
      console.log("not found")
      return;
    }
    
    filter.classList.add(filterAnimation[`animation${temp}`]);
    
    cogwheel.classList.add(cogwheelAnimation[`animation${temp}`]);
    energyBall.classList.add(energyBallAnimation[`animation${temp}`])
  }

