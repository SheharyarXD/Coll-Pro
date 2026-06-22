import React, { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "../contexts/LanguageContext";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react"; // Moved import to top

interface LogoutDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: (reason: string, comment?: string) => Promise<void>;
}

const LogoutDialog: React.FC<LogoutDialogProps> = ({
  isOpen,
  onClose,
  onLogout,
}) => {
  const [reason, setReason] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const { t } = useLanguage();
  const { toast } = useToast();

  const logoutReasons = [
    { value: "End of Shift", label: t("label.end_of_shift") },
    { value: "Personal Reason", label: t("label.personal_reason") },
    { value: "System Issue", label: t("label.system_issue") },
    {
      value: "Supervisor Request",
      label: t("label.supervisor_request"),
    },
    { value: "Break", label: t("label.break") },
    { value: "Other", label: t("label.other") },
  ];

  const handleSubmit = async () => {
    
    if (!reason) {
      setError(t("message.reason_required"));
      return;
    }
    if (reason === "Other" && !comment.trim()) {
      setError(t("message.comment_required"));
      return;
    }
    setError(null);
    setLoading(true);
    try {
      // Call logout with reason and comment
      await onLogout(reason, comment);
      setReason("");
      setComment("");
      toast({
        title: t("message.logged_out"),
        description: `You have successfully logged out. Reason: ${reason}${comment ? ` (${comment})` : ""}`,
      });
      onClose();
    } catch (err) {
      setError(t("message.logout_failed_please_try_again"));
      toast({
        title: t("message.logout_failed"),
        description: t("message.there_was_an_error_logging_out_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("label.logout_title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("label.logout_description")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-4">
          <RadioGroup onValueChange={setReason} value={reason}>
            {logoutReasons.map((r) => (
              <div key={r.value} className="flex items-center space-x-2">
                <RadioGroupItem value={r.value} id={`reason-${r.value}`} />
                <Label htmlFor={`reason-${r.value}`}>{r.label}</Label>
              </div>
            ))}
          </RadioGroup>
          {reason === "Other" && (
            <div className="space-y-2">
              <Label htmlFor="comment">{t("label.comment_label")}</Label>
              <Textarea
                id="comment"
                placeholder={t("label.comment_placeholder")}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
          )}
          {error && <p className="text-destructive text-sm">{error}</p>}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose} disabled={loading}>
            {t("button.cancel")}
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("label.logging_out")}
              </>
            ) : (
              t("button.confirm_logout")
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default LogoutDialog;
