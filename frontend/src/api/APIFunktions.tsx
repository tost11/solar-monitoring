import {toast} from "react-toastify";

export async function doRequest<T>(path: string, method: string,body?: unknown):Promise<T> {
    let header;
    let init;
    header = {
      'Content-Type': 'application/json'
    }
    if (method.toLocaleUpperCase() !== "GET") {
      init = {
        method: method,
        body: JSON.stringify(body),
        headers: header
      }
    } else {
      init = {
        method: method,
        headers: header
      }
    }
    let resp = await fetch(path,init);
    if (!resp.ok) {
      try{
        let data = await resp.json();
        toast.error(data.error)
      }catch (_ex){
        toast.error('Error on fetching data')
      }
      throw resp;
    }
    return await resp.json();
}


export async function doRequestNoBody(path: string, method: string,body?: unknown) {
  let header;
  let init;
  header = {
    'Content-Type': 'application/json'
  }
  if (method.toLocaleUpperCase() !== "GET") {
    init = {
      method: method,
      body: JSON.stringify(body),
      headers: header
    }
  } else {
    init = {
      method: method,
      headers: header
    }
  }
  let resp = await fetch(path,init);
  if (!resp.ok) {
    try{
      let data = await resp.json();
      toast.error(data.error)
    }catch (_ex){
      toast.error('Error on fetching data')
    }
    throw resp;
  }
}

