import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { Download, Printer, Share2 } from "lucide-react";
import React, { useRef, useState } from "react";
import { useHardCollectionContext } from "../../contexts/HardCollectionContext";
import {
  generateJobSheetPDF,
  generateJobSheetPDFFromElement,
} from "../../utils/jobSheetGenerator";
import { JobSheetView } from "./JobSheetView";
import { ShareJobSheetDialog } from "./ShareJobSheetDialog";

/**
 * Job Sheet Dialog Component
 *
 * Displays a job sheet for a case with options to print, download, and share
 */
export const JobSheetDialog: React.FC = () => {
  const { state, dispatch } = useHardCollectionContext();
  const { selectedCase, showJobSheet } = state;
  const { toast } = useToast();
  const printRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();
  const [showShareDialog, setShowShareDialog] = useState(false);

  const jobSheetTitle = selectedCase
    ? (() => {
        const fallback = `Job sheet - ${selectedCase.id}`;
        const raw = t("label.hard_collection_dialogs_job_sheet_title") || fallback;
        return raw.replace("{id}", String(selectedCase.id));
      })()
    : "Job sheet";

  const handleClose = () => {
    dispatch({ type: "SET_SHOW_JOB_SHEET", payload: false });
  };

  const handlePrint = async () => {
    if (!selectedCase || !printRef.current) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast({
        title: t("message.error") || "Error",
        description:
          t("message.error_description") ||
          "Unable to open print preview. Please allow popups for this site.",
        variant: "destructive",
      });
      return;
    }

    printWindow.document.write("<p>Preparing job sheet...</p>");

    try {
      const filename = `jobsheet-${selectedCase.id}-${new Date().toISOString().split("T")[0]}.pdf`;
      // const pdfBlob = await generateJobSheetPDFFromElement(printRef.current, filename);
      const pdfBlob = await generateJobSheetPDF(selectedCase);
      const url = URL.createObjectURL(pdfBlob);

      let fallbackTimer: number | null = null;
      const cleanup = () => {
        URL.revokeObjectURL(url);
        try {
          printWindow.close();
        } catch (_) {
          // Window may already be closed by the browser/print dialog
        }
        if (fallbackTimer) {
          window.clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
      };

      const handlePrintReady = () => {
        printWindow.removeEventListener("load", handlePrintReady);
        printWindow.focus();
        printWindow.print();
      };

      printWindow.addEventListener("load", handlePrintReady);
      printWindow.addEventListener("afterprint", cleanup);
      fallbackTimer = window.setTimeout(() => cleanup(), 15000);

      printWindow.location.href = url;
    } catch (error) {
      printWindow.close();
      toast({
        title: t("message.error") || "Error",
        description:
          t("message.error_description") ||
          "Failed to generate print preview",
        variant: "destructive",
      });
    }
  };

  const handleDownloadPDF = async () => {
    if (!selectedCase) return;

    try {
      const filename = `jobsheet-${selectedCase.id}-${new Date().toISOString().split("T")[0]}.pdf`;
      const container = printRef.current;
      const pdfBlob = container
         ? await generateJobSheetPDF(selectedCase)
         :await generateJobSheetPDF(selectedCase);
        // ? await generateJobSheetPDFFromElement(container, filename)
        // : await generateJobSheetPDF(selectedCase);
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: t("button.agent_tracker_success") || "Success",
        description:
          t("message.success_description") ||
          "Job sheet downloaded as PDF",
      });
    } catch (error) {
      toast({
        title: t("message.error") || "Error",
        description:
          t("message.error_description") ||
          "Failed to generate PDF",
        variant: "destructive",
      });
    }
  };

  const handleShareEmail = () => {
    if (!selectedCase) return;
    setShowShareDialog(true);
  };

  if (!selectedCase) return null;

  return (
    <>
      <Dialog open={showJobSheet} onOpenChange={handleClose}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{jobSheetTitle}</span>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrint}
                  className="print:hidden"
                >
                  <Printer className="h-4 w-4 mr-2" />
                  {t("button.print") || "Print"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadPDF}
                  className="print:hidden"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {t("button.hard_collection_dialogs_job_sheet_download") ||
                    "Download PDF"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleShareEmail}
                  className="print:hidden"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  {t("button.share_1bjem7") || "Share"}
                </Button>
              </div>
            </DialogTitle>
          </DialogHeader>

          <div ref={printRef} className="job-sheet-print print:p-8">
            <JobSheetView caseData={selectedCase} />
          </div>

          <DialogFooter className="print:hidden">
            <Button variant="outline" onClick={handleClose}>
              {t("button.close") || "Close"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <ShareJobSheetDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        caseData={selectedCase}
      />
    </>
  );
};
