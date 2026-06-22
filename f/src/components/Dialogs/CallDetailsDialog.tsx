import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useHardCollectionContext } from "../../contexts/HardCollectionContext";
import { useLanguage } from "../../contexts/LanguageContext";

/**
 * Call details dialog component
 *
 * Displays detailed information about a selected call
 */
export const CallDetailsDialog: React.FC = () => {
  const { t } = useLanguage();
  const { state, dispatch } = useHardCollectionContext();
  const { selectedCall, showCallDetails } = state;

  const handleClose = () => {
    dispatch({ type: "SET_SHOW_CALL_DETAILS", payload: false });
    dispatch({ type: "SET_SELECTED_CALL", payload: null });
  };

  if (!selectedCall) return null;

  return (
    <Dialog open={showCallDetails} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("label.qo_ng_iroq_tafsilotlari")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p>{t("label.call_details_will_be_implemented_here")}</p>
          <p>{t("label.selected_call")} {selectedCall.id}</p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            {t("button.yopish")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
