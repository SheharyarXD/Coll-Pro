import { CallRecord } from "@/Interfaces/CallRecord.interface.ts";
import { DebtorSearchResult } from "@/Interfaces/DebtorInterface.ts";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/helper.ts";
import { Eye, Mail, Phone } from "lucide-react";
import React, { useState, useEffect } from "react";
import { useSyncContext } from "../contexts/SyncContext";
import { useLanguage } from "../contexts/LanguageContext";
import AccountDetailsModal from "./AccountDetailsModal";
import CallingDialog from "./CallingDialog";
import SendSMSModal from "./SendSMSModal";

interface RiskInfo {
  level: "High" | "Medium" | "Low";
  color: "destructive" | "warning" | "success";
}

interface DashboardAccountCardProps {
  customer: DebtorSearchResult;
  totalDebtAmount: number;
  riskInfo: RiskInfo;
  // Optional: allow parent to remove this account from list when converted to case
  onCaseCreated?: (accountId: number | string) => void;
}

const DashboardAccountCard: React.FC<DashboardAccountCardProps> = ({
  customer,
  totalDebtAmount,
  riskInfo,
  onCaseCreated,
}) => {
  const { t } = useLanguage();
  const { broadcastUpdate } = useSyncContext();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCallingDialogOpen, setIsCallingDialogOpen] = useState(false);
    const [openSMS, setSMSOpen] = useState(false);
  // SMS records state


  // Safety check for customer object
  if (!customer) {
    return null;
  }

  const handleCall = async () => {
    setIsCallingDialogOpen(true);
  };

  const handleCallComplete = (callData: {
    duration: number;
    remark: string;
    disposition: string;
    callRecord?: CallRecord | null;
  }) => {
    
    try {
      // Create call record for synchronization with Advanced Debtor Search
      const callRecord = {
        customerId: customer.recordNo,
        customerName: customer.name || "Unknown Customer",
        phoneNumber: customer.phoneNumber || "N/A",
        contractNo: customer.contractNo || "N/A",
        pinfl: customer.pinfl || "N/A",
        debtAmount: totalDebtAmount || 0,
        status: customer.status,
        timestamp: new Date().toISOString(),
        callType: "outbound",
        source: "dashboard",
        callData,
      };

      // Broadcast the call initiation to sync with other components
      broadcastUpdate("CALL_INITIATED", callRecord);

      // Show success toast
      toast({
        title: t("message.call_completed"),
        description: `Call to ${customer.name || "customer"} completed successfully.`,
        duration: 3000,
      });

      setIsCallingDialogOpen(false);
      console.log("Call completed:", callRecord);
    } catch (error) {
      console.error("Error completing call:", error);
      toast({
        title: t("message.call_failed"),
        description: t("message.unable_to_complete_call_please_try_again"),
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleEmail = async () => {
    
    try {
      if (!customer.email) {
        toast({
          title: t("message.email_error"),
          description: t("message.no_email_address_available_for_this_customer"),
          variant: "destructive",
          duration: 3000,
        });
        return;
      }

      const emailData = {
        customerId: customer.recordNo,
        customerName: customer.name || "Unknown Customer",
        email: customer.email,
        contractNo: customer.contractNo || "N/A",
        pinfl: customer.pinfl || "N/A",
        debtAmount: totalDebtAmount || 0,
        status: customer.status,
        timestamp: new Date().toISOString(),
        source: "dashboard",
      };

      // Broadcast the email action
      broadcastUpdate("EMAIL_INITIATED", emailData);

      toast({
        title: t("message.email_composer"),
        description: `Opening email to ${customer.name || "customer"}`,
        duration: 3000,
      });

      console.log("Email initiated:", emailData);
    } catch (error) {
      console.error("Error initiating email:", error);
      toast({
        title: t("message.email_failed"),
        description: t("message.unable_to_open_email_composer"),
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleViewAccount = () => {
    
    try {
      const accountData = {
        customerId: customer.recordNo,
        customerName: customer.name,
        email: customer.email,
        phone: customer.phoneNumber,
        contractNo: customer.contractNo,
        pinfl: customer.pinfl,
        debtAmount: totalDebtAmount,
        status: customer.status,
        riskLevel: riskInfo.level,
        timestamp: new Date().toISOString(),
        source: "dashboard",
      };

      // Broadcast the view action
      broadcastUpdate("ACCOUNT_VIEWED", accountData);

      // Open the modal
      setIsModalOpen(true);

      console.log("Account viewed:", accountData);
    } catch (error) {
      console.error("Error viewing account:", error);
      toast({
        title: t("message.view_failed"),
        description: t("message.unable_to_load_account_details"),
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const getStatusBadge = (status?: "OVERDUE" | "CURRENT" | "CRITICAL") => {
    
    switch (status) {
      case "CRITICAL":
        return (
          <Badge variant="destructive" className="bg-red-600 text-white">
            {t("label.critical")}
          </Badge>
        );
      case "OVERDUE":
        return (
          <Badge variant="destructive" className="bg-red-500 text-white">
            {t("label.overdue")}
          </Badge>
        );
      case "CURRENT":
        return (
          <Badge variant="default" className="bg-green-500 text-white">
            {t("label.common_current")}
          </Badge>
        );
      default:
        return <Badge variant="outline">{t("label.unknown")}</Badge>;
    }
  };

  const getStatusDescription = (
    status?: "OVERDUE" | "CURRENT" | "CRITICAL",
  ) => {
    
    switch (status) {
      case "CRITICAL":
        return t("label.immediate_action_required");
      case "OVERDUE":
        return t("label.payment_overdue");
      case "CURRENT":
        return t("label.account_in_good_standing");
      default:
        return t("label.status_unknown");
    }
  };

const handleSendSMSFromAccountModal = () => {
  // setIsModalOpen(false);
  setSMSOpen(true);      
};


  return (
    <Card className="flex flex-col items-start md:flex-row md:items-center justify-between p-4 border rounded-lg bg-card  hover:bg-card transition-colors">
      <div className="flex items-center gap-4">
        <Avatar className="h-10 w-10">
          <AvatarImage
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${customer.recordNo}`}
            alt={customer.name}
          />
          <AvatarFallback className="text-sm">
            {customer.name
              ? customer.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
              : "N/A"}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="font-medium">{customer.name ?? "N/A"}</div>{" "}
          {/* Add check for customer.name */}
          <div className="text-sm text-muted-foreground">
            <Phone className="h-3 w-3 inline-block mr-1" />
            {customer.phoneNumber ?? "N/A"} {/* Add check for customer.phone */}
          </div>
          <div className="text-xs text-muted-foreground">
            <Mail className="h-3 w-3 inline-block mr-1" />
            {customer.email ?? "N/A"} {/* Add check for customer.email */}
          </div>
          <div className="text-xs text-muted-foreground">
            <span className="font-medium">{t("label.contract_no")}:</span>{" "}
            {customer.contractNo ?? "N/A"}
          </div>
          <div className="text-xs text-muted-foreground">
            <span className="font-medium">{t("label.pinflz")}:</span>{" "}
            {customer.pinfl ?? "N/A"}
          </div>
        </div>
      </div>

      <div className="text-center">
        <div className="font-bold text-lg">
          {formatCurrency(totalDebtAmount)}
        </div>
        <div className="text-xs text-muted-foreground">{t("label.total_debt")}</div>
      </div>

      <div className="flex flex-col items-center gap-2">
        {/* Account Status */}
        <div className="flex flex-col items-center gap-1">
          {/*{getStatusBadge(customer.status)}*/}
          <span className="text-xs text-muted-foreground text-center">
            {/*{getStatusDescription(customer.status)}*/}
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-2">
        <Button
          variant="default"
          size="sm"
          onClick={handleCall}
          className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white"
        >
          <Phone className="h-4 w-4 mr-1" /> {t("button.call")}
        </Button><Button
  variant="outline"
  size="sm"
  // onClick={() => setSMSOpen(true)}
  onClick={(e) => {
    e.stopPropagation();   // ⭐ Prevent closing parent modal
    setSMSOpen(true);
  }}
className="w-full sm:w-auto"
>
  <Mail className="h-4 w-4 mr-1" /> {t("button.sms")}
</Button>

{openSMS && (
  <SendSMSModal
    isOpen={openSMS}
    onClose={() => setSMSOpen(false)}
    recordNo={Number(customer.recordNo)}
    debtorName={customer.name}
    clientName={customer.client}
    debtAmount={totalDebtAmount}
    phoneNumber={customer.phoneNumber}
  />
)}

        <Button
          variant="secondary"
          size="sm"
          
          onClick={handleViewAccount}
          className="w-full sm:w-auto bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
        >
          <Eye className="h-4 w-4 mr-1" /> {t("button.view_details")}
        </Button>
      </div>
      {/* Account Details Modal */}
      { isModalOpen &&
          <AccountDetailsModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
                onSendSMS={handleSendSMSFromAccountModal}   // ⭐ New callback
              customer={customer}
              totalDebtAmount={customer?.totalAmount || 0}
              riskInfo={riskInfo}
          />
      }


      {/* Calling Dialog */}
      { isCallingDialogOpen &&
          <CallingDialog
              isOpen={isCallingDialogOpen}
              onClose={() => setIsCallingDialogOpen(false)}
              onCallComplete={handleCallComplete}
              contactName={customer.name || "Unknown Customer"}
              phoneNumber={customer.phoneNumber || "N/A"}
              accountId={customer.recordNo || "N/A"}
              // Soft Collection module id (from DB: modules.id = 1)
              moduleId={1}
              onCaseCreated={onCaseCreated}
          />
      }

    </Card>
  );
};

export default DashboardAccountCard;
