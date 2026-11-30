import React, {useEffect, useRef} from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogTitle from "@mui/material/DialogTitle";
import {Login} from "../../context/UserContext"
import {useNavigate} from "react-router-dom";
import {useTranslation} from "react-i18next";
import {apiDeleteUser} from "../../api/UserAPIFunctions";

interface LogoutProps {
  setLogin: (login?:Login) => void;
  onClose:()=>void;
  open:boolean;
}

export default function DeleteUserModal({setLogin,onClose,open}: LogoutProps) {

  const { t } = useTranslation()
  const noButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      noButtonRef.current?.focus();
    }
  }, [open]);

  const logout = ()=>{
    setLogin(undefined)
    onClose()
    navigate("/")
  }

  const deleteUser = ()=>{
    apiDeleteUser().then(logout)
  }

  let navigate = useNavigate()
  return <div>
    <Dialog
    open={open}
    onClose={()=>onClose}
    aria-labelledby="draggable-dialog-title">
      <DialogTitle style={{ cursor: 'move' }} id="draggable-dialog-title">
        {t("components.delete_user_modal.delete_question")}
      </DialogTitle>

      <DialogActions>
        <Button onClick={deleteUser} color="primary">
          {t("common.yes")}
        </Button>
        <Button ref={noButtonRef} onClick={()=>{
          onClose()}
        } color="primary">
          {t("common.no")}
        </Button>
      </DialogActions>
    </Dialog>
  </div>
}
