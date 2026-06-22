import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import { Phone, PhoneOff } from "lucide-react";
import React from "react";
import { useHardCollectionContext } from "../../contexts/HardCollectionContext";

/**
 * Make call dialog component
 *
 * Provides interface for initiating phone calls
 */
export const MakeCallDialog: React.FC = () => {
  const { state, dispatch, makeCall } = useHardCollectionContext();
  const { showMakeCall, makeCallForm } = state;
  const { t } = useLanguage();

  const handleClose = () => {
    dispatch({ type: "SET_SHOW_MAKE_CALL", payload: false });
    dispatch({ type: "RESET_MAKE_CALL_FORM" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await makeCall(makeCallForm);
      handleClose();
    } catch (error) {
      console.error("Error making call:", error);
    }
  };

  const handleFormChange = (field: string, value: string) => {
    dispatch({
      type: "SET_MAKE_CALL_FORM",
      payload: { [field]: value },
    });
  };

  return (
    <Dialog open={showMakeCall} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Phone className="h-5 w-5 text-green-600" />
            <span>
              {t("button.make_call") || "Make Call"}
            </span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="phoneNumber">
              {t("label.phone_label") ||
                "Phone number *"}
            </Label>
            <Input
              id="phoneNumber"
              type="tel"
              placeholder={
                t("message.998_90_123_45_67") ||
                "+998 90 123 45 67"
              }
              value={makeCallForm.phoneNumber}
              onChange={(e) => handleFormChange("phoneNumber", e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="debtorName">
              {t("label.hard_collection_dialogs_make_call_debtor_name") || "Debtor name"}
            </Label>
            <Input
              id="debtorName"
              placeholder={
                t("label.hard_collection_dialogs_make_call_debtor_name") ||
                "Debtor name"
              }
              value={makeCallForm.debtorName}
              onChange={(e) => handleFormChange("debtorName", e.target.value)}
              readOnly={!!makeCallForm.caseId}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="caseId">
              {t("label.case_id") || "Case ID"}
            </Label>
            <Input
              id="caseId"
              placeholder={
                t("label.hard_collection_dialogs_make_call_placeholders_case_id") ||
                "CASE-001"
              }
              value={makeCallForm.caseId}
              onChange={(e) => handleFormChange("caseId", e.target.value)}
              readOnly={!!makeCallForm.caseId}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">
              {t("label.priority") || "Priority"}
            </Label>
            <Select
              value={makeCallForm.priority}
              onValueChange={(value) => handleFormChange("priority", value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">
                  {t("label.low") || "Low"}
                </SelectItem>
                <SelectItem value="medium">
                  {t("label.medium") || "Medium"}
                </SelectItem>
                <SelectItem value="high">
                  {t("label.high") || "High"}
                </SelectItem>
                <SelectItem value="urgent">
                  {t("label.urgent") || "Urgent"}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">
              {t("label.notes") || "Notes"}
            </Label>
            <Textarea
              id="notes"
              placeholder={
                t("label.hard_collection_dialogs_make_call_placeholders_notes") ||
                "Notes about the call..."
              }
              value={makeCallForm.notes}
              onChange={(e) => handleFormChange("notes", e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter className="flex justify-between">
            <Button type="button" variant="outline" onClick={handleClose}>
              <PhoneOff className="h-4 w-4 mr-2" />
              {t("button.cancel") || "Cancel"}
            </Button>
            <Button
              type="submit"
              className="bg-green-600 hover:bg-green-700"
              disabled={!makeCallForm.phoneNumber}
            >
              <Phone className="h-4 w-4 mr-2" />
              {t("button.start_call") || "Make Call"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
