import React, {useEffect, useRef} from "react";
import moment from "moment";

export interface ContinuousUpdateWrapperProps{
  fetchTimout: number,
  fullReloadTimeout?: number,
  updateCallback: () => Promise<boolean>,
  fullReloadCallback?: () => Promise<boolean>,
  active: boolean
}

export default function ContinuousUpdateWrapper({fetchTimout,updateCallback,active,fullReloadTimeout,fullReloadCallback}:ContinuousUpdateWrapperProps) {

  const lastSuccessfulCall = useRef(moment())

  const timer = useRef<NodeJS.Timeout>()

  const timoutCallback = async () => {
    timer.current = setTimeout(timoutCallback, fetchTimout)

    var last = lastSuccessfulCall.current

    let isOk: boolean;
    if (fullReloadTimeout) {
      let now = moment();
      var diff = now.diff(last)

      if (diff > fullReloadTimeout && fullReloadCallback) {
        isOk = await fullReloadCallback()
      } else {
        isOk = await updateCallback()
      }
    } else {
      isOk = await updateCallback()
    }

    if (isOk) {
      lastSuccessfulCall.current = moment()
    }
  }

  const internalClearTimeout=()=>{
    if(timer.current != undefined){
      clearTimeout(timer.current)
      timer.current = undefined
    }
  }

  const startNewTimeout= () => {
    timer.current = setTimeout(timoutCallback, fetchTimout)
    lastSuccessfulCall.current = moment()
  }

  useEffect(()=>{
    startNewTimeout();

    return internalClearTimeout;
    // the self-scheduling timeout chain intentionally keeps the mount-render
    // callbacks; re-running this effect on every render would reset the interval
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(()=>{
    if(active){
      if(timer.current == undefined){
        startNewTimeout();
      }
    }else{
      if(timer.current != undefined){
        internalClearTimeout();
      }
    }
    // startNewTimeout changes identity on every parent render (inline lambdas
    // in props); re-running this guarded effect on every render would be a no-op
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[active])

  return<>

  </>
}
