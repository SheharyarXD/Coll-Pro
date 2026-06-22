import React, { useState, useEffect } from "react";
import apiClient from "@/lib/api.ts";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import SMSPreviewModal from "./SMSPreviewModal";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { SmsTemplate } from "@/types/sms-template";
import { smsTemplateService } from "../services/smsTemplateService";
import {useApp} from "@/contexts/AppContext.tsx";
import { useLanguage } from "../contexts/LanguageContext";

interface SendSMSModalProps {
  isOpen: boolean;
  onClose: () => void;
  recordNo: number;
  debtorName: string;
  debtAmount: number;
  phoneNumber: string;
  clientName: string;
}

const SendSMSModal: React.FC<SendSMSModalProps> = ({
  isOpen,
  onClose,
  recordNo,
  debtorName,
  debtAmount,
  clientName,
  phoneNumber,
}) => {
  const { t } = useLanguage();
  const {clients} = useApp();
  const [template, setTemplate] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [templates, setTemplates] = useState<SmsTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );

  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [templateText, setTemplateText] = useState<string>("");
  const [mainModalOpen, setMainModalOpen] = useState(isOpen);


  const handlePreview = () => {
    
    if (!templateText.trim()) return alert("Please type a message first.");
    setMainModalOpen(false); // Close main modal when preview opens to avoid overlay conflicts
    setPreviewOpen(true);
  };

  const handleBackFromPreview = () => {
    setPreviewOpen(false);
    setMainModalOpen(true); // Reopen main modal when going back
  };

  // Sync mainModalOpen with isOpen prop when preview is closed
  useEffect(() => {
    if (!previewOpen) {
      setMainModalOpen(isOpen);
    }
  }, [isOpen, previewOpen]);


useEffect(() => {
  
  smsTemplateService.getAll().then((res) => {
    
    if (res.success && res.data && clientName && clients.length > 0) {
      setTemplateText("");

      const matchedClient = clients.find(
        (c) => c.clientName.toLowerCase().trim() === clientName.toLowerCase().trim()
      );

      if (matchedClient) {
        const filtered = res.data.filter(
          (t) => Number(t.clientId) === Number(matchedClient.id)
        );
        setTemplates(filtered);
      } else {
        // If no match found, clear templates
        setTemplates([]);
      }
    }
  });
}, [clientName, clients]);


  // Update message text when template selected
  useEffect(() => {
    
    if (selectedTemplateId) {
      const template = templates.find(
        (t) => t.id === Number(selectedTemplateId)
      );
      if (template) {
        setTemplateText(template.content || "");
      }
    } else {
      setTemplateText("");
    }
  }, [selectedTemplateId, templates]);
  return (
    <>
      {/* --- Main Modal --- */}
      <Dialog 
        open={mainModalOpen} 
        onOpenChange={(open) => {
          if (!open && !previewOpen) {
            onClose();
          }
          setMainModalOpen(open);
        }} 
      >
        <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="text-center">
              {t("label.send_sms_to")} {debtorName}
            </DialogTitle>
          </DialogHeader>
          <div className="mb-3 text-sm text-gray-700">
            <p>
              <span className="font-medium">{t("label.record_no")}</span> {recordNo}
            </p>
            <p>
              <span className="font-medium">{t("label.debt_amount")}</span>{" "}
              <span className="text-red-600 font-semibold">
                  ${debtAmount.toLocaleString()}
                </span>
            </p>
          </div>

          {/* Phone Number */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              {t("label.select_phone_numbers")}
            </label>
            <div className="flex items-center gap-2 border rounded-md p-2">
              <input
                  type="checkbox"
                  checked
                  readOnly
                  className="accent-blue-600"
              />
              <span className="font-mono text-sm">{phoneNumber}</span>
            </div>
          </div>

          {/* Client */}
          {/* <div className="space-y-2">
              <Label htmlFor="filter-client">Filter by Client</Label>
              <Select
                value={selectedClientId || undefined}
                onValueChange={(value) => setSelectedClientId(value)}
              >
                <SelectTrigger id="filter-client">
                  <SelectValue placeholder="Select Client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.length > 0 ? (
                    clients.map((client) => (
                      <SelectItem key={client.id} value={String(client.id)}>
                        {client.clientName}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>
                      No Clients Found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div> */}

          {/* Template */}
          <div className="space-y-2">
            <Label htmlFor="message-template">{t("label.message_template")}</Label>
            <Select
                key={selectedTemplateId ?? "none"}
                value={selectedTemplateId ?? undefined}
                onValueChange={(value) => {
                  const selected = templates.find(
                      (u) => u.id === Number(value)
                  );
                  if (selected) {
                    setTemplate(selected.name);
                    setSelectedTemplateId(value);
                  }
                }}
            >
              <SelectTrigger id="message-template">
                <SelectValue placeholder={t("label.select_template")}/>
              </SelectTrigger>
              <SelectContent
                  className="z-[9999]"
                  position="popper"
                  sideOffset={4}>
                {templates.map((template) => (
                    <SelectItem
                        key={template.id}
                        value={template.id.toString()}
                    >
                      {template.name}
                    </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Message Content */}
          <div className="space-y-2">
            <Label htmlFor="message">{t("label.message_content")}</Label>
            <Textarea
                id="message"
                value={templateText}
                onChange={(e) => setTemplateText(e.target.value)}
                placeholder={t("label.type_your_sms_message_here")}
                className="min-h-[120px]"
            />
            <div className="text-right text-sm text-gray-500">
              {templateText ? templateText.length : 0} {t("label.160_characters")}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 mt-4">
            <button
                onClick={onClose}
                className="px-4 py-2 text-sm bg-gray-200 rounded-md hover:bg-gray-300"
            >
              {t("button.cancel")}
            </button>
            <button
                onClick={handlePreview}
                className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              {t("button.preview")}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* --- Preview Modal (Closes parent to avoid overlay conflicts) --- */}
      {previewOpen && (
          <SMSPreviewModal
              isOpen={previewOpen}
              onClose={() => {
                setPreviewOpen(false);
                onClose(); // Close everything when SMS is sent or modal is closed
              }}
              onBack={handleBackFromPreview}
              debtorName={debtorName}
              recordNo={recordNo}
              debtAmount={debtAmount}
              phoneNumber={phoneNumber}
              message={templateText}
              template={template}
          />
      )}
    </>
  );
};

export default SendSMSModal;