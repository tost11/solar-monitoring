import React, {useEffect, useRef} from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogTitle from "@mui/material/DialogTitle";
import {useTranslation} from "react-i18next";

interface ConfirmModalProps {
  open: boolean
  question: string
  onConfirm: () => void
  onClose: () => void
}

export default function ConfirmModal({open, question, onConfirm, onClose}: ConfirmModalProps) {

  const {t} = useTranslation()
  const noButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      noButtonRef.current?.focus();
    }
  }, [open]);

  return <div>
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="confirm-dialog-title">
      <DialogTitle id="confirm-dialog-title">
        {question}
      </DialogTitle>

      <DialogActions>
        <Button onClick={() => {
          onConfirm()
          onClose()
        }} color="primary">
          {t("common.yes")}
        </Button>
        <Button ref={noButtonRef} onClick={onClose} color="primary">
          {t("common.no")}
        </Button>
      </DialogActions>
    </Dialog>
  </div>
}
