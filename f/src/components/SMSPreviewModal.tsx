import React from "react";
import { Dialog } from "@headlessui/react";
import apiClient from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";
import { Keyword } from "@/Interfaces/Keyword.interface";
import { useState,useEffect } from "react";
import { useLanguage } from "../contexts/LanguageContext";

interface SMSPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBack: () => void;
  debtorName: string;
  recordNo: number;
  debtAmount: number;
  phoneNumber: string;
  message: string;
  template: string;
}

const SMSPreviewModal: React.FC<SMSPreviewModalProps> = ({
  isOpen,
  onClose,
  onBack,
  debtorName,
  recordNo,
  debtAmount,
  phoneNumber,
  message,
  template,
}) => {
  const { t } = useLanguage();
  const charCount = message.length;
  const smsParts = Math.ceil(charCount / 160);
  const [accounts, setAccounts] = useState([] as any[]);
  const [keywords, setKeywords] = useState<Keyword[]>([]);

  // Fetch accounts
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const res: any = await apiClient.get(`${API_ENDPOINTS.ACCOUNT}/all-original`);
    
        console.log("API Response:", res);
    
        // Safely handle various response shapes
        const accountsData: any[] = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.data)
            ? res.data.data
            : [];
        console.log("Filtered Accounts:", accountsData);
    
        setAccounts(accountsData);
      } catch (err) {
        console.error("Error fetching accounts:", err);
      }
    };
    
    fetchAccounts();
  }, []);

  // Fetch all keywords
  const fetchKeywords = async () => {
    try {
      const res = await apiClient.get(API_ENDPOINTS.KEYWORDS);
  
      if (res && (res as any).success) {
        const data = (res as any).data as Keyword[];
        setKeywords(data);
      }
    } catch (error) {
      console.error("Error fetching keywords:", error);
    }
  };

  useEffect(() => {
    fetchKeywords();
  }, []);

  // Replace keywords function - must be defined before handleSend
  const replaceKeywords = (msg: string) => {
    let replacedMsg = msg;

    keywords.forEach((kw) => {
      const key = kw.keywordName.replace(/[{}]/g, "").trim(); 
      const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, "gi");
      
      const accValue = `${kw.description}`; 
      replacedMsg = replacedMsg.replace(regex, accValue);
    });

    const account = accounts.find(a => a.id === recordNo);
    if (account) {
      Object.entries(account).forEach(([field, value]) => {
        const regex = new RegExp(`\\[\\[\\s*${field}\\s*\\]\\]`, "gi");
        replacedMsg = replacedMsg.replace(regex, value?.toString() ?? "");
      });
    }

    console.log("Replaced Msg", replacedMsg);
    return replacedMsg;
  };

  const handleSend = async () => {
    
    try {
      // Replace keywords before sending to match what's shown in preview
      const replacedMessage = replaceKeywords(message).trim();
      
      const payload = {
        phone: phoneNumber,
        text: replacedMessage, // Use replaced message instead of raw message
        accountId: recordNo, // Include account ID for SMS report
      };
      
      const res = await apiClient.post(API_ENDPOINTS.SINGLE_SMS, payload);
      if(res){
        alert(" SMS Sent Successfully!");
      }
      console.log("SMS Response:", res.data);

      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to send SMS.");
    } 
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-[1000]">
      <div 
        className="fixed inset-0 bg-black/40" 
        aria-hidden="true"
        style={{ zIndex: 1000 }}
      />
      <div 
        className="fixed inset-0 flex items-center justify-center p-4"
        style={{ zIndex: 1001, pointerEvents: 'none' }}
      >
        <Dialog.Panel 
          className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl"
          style={{ zIndex: 1002, pointerEvents: 'auto' }}
          onClick={(e) => e.stopPropagation()}
        >
          <Dialog.Title className="text-lg font-semibold mb-4">
            {t("label.preview_sms")} {debtorName}
          </Dialog.Title>

          <div className="text-sm text-gray-700 mb-2">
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

          <div className="border rounded-md p-3 mb-3">
            <p className="text-sm font-medium mb-1">{t("label.recipients_1")}</p>
            <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-md text-sm font-mono">
              {phoneNumber}
            </span>
          </div>

          <div className="border rounded-md p-3 mb-3">
            <p className="text-sm font-medium mb-1">{t("label.template_title")}</p>
            <p className="text-sm">{template || "Custom Message"}</p>
          </div>

          <div className="border rounded-md p-3 mb-3">
            <p className="text-sm font-medium mb-1">{t("label.message_content")}</p>
            <p className="text-sm whitespace-pre-line">{replaceKeywords(message).trim()}</p>
          </div>

          <p className="text-xs text-gray-500 mb-3">
            {t("label.character_count")} {charCount} {t("label.sms_parts")} {smsParts}
          </p>

          <div className="bg-yellow-100 text-yellow-700 p-2 rounded-md text-xs mb-3">
            {t("label.ready_to_send_this_will_send")} {smsParts} {t("label.sms_part_s_to_1_recipient")}
          </div>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 text-sm bg-gray-200 rounded-md hover:bg-gray-300"
            >
              {t("button.back_to_edit")}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSend();
              }}
              className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 relative z-[1003]"
              style={{ pointerEvents: 'auto' }}
            >
              {t("button.confirm_and_send_sms")}
            </button>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default SMSPreviewModal;
