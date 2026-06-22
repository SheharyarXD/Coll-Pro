import { PaymentMethod } from "@/components/CallingDialog.tsx";
import { PromiseFormData } from "@/components/StaffWorkloadManager.tsx";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { API_ENDPOINTS } from "@/constants";
import { STATUS_PROMISE_TO_PAY } from "@/constants/common.ts";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext.tsx";
import { useSocket } from "@/contexts/SocketContext.tsx";
import { Agent } from "@/Interfaces/Agent.interface.ts";
import { CallRecord } from "@/Interfaces/CallRecord.interface.ts";
import apiClient from "@/lib/api";
import { formatCallDuration } from "@/lib/callUtils.ts";
import { callRequest, endCall, session } from "@/lib/sip.ts";
import { ApiResponse } from "@/types/api";
import { format } from "date-fns";
import {
  Clock,
  DollarSign,
  Eye,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  User,
  Volume2,
  VolumeX
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "./ui/use-toast";
import { useLanguage } from "../contexts/LanguageContext";

interface CampaignCallingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  contactName: string;
  phoneNumber: string;
  contactInfo?: {
    email?: string;
    company?: string;
    avatar?: string;
    pinfl?: string;
  };
  accountId?: string;
  campaignId?: string;
  onDetailView?: (viewDetail: boolean) => void;
  onSimilarView?: (viewSimilar: boolean) => void;
  callStatus: string;
  setCallStatus: (status: string) => void;
  onCallComplete?: (callData: {
    duration: number;
    remark: string;
    disposition: string;
    callRecord?: CallRecord | null;
  }) => void;
  selectedAccounts?: string[];
}

type CallStatus =
  | 8
  | "incoming"
  | "dialing"
  | "ringing"
  | "connected"
  | "ended"
  | "failed"
  | "Registered"
  | "Registration Failed"
  | "Disconnected";

const CampaignCallingDialog: React.FC<CampaignCallingDialogProps> = ({
  isOpen,
  callStatus,
  setCallStatus,
  onClose,
  contactName,
  phoneNumber,
  contactInfo,
  accountId,
  campaignId,
  onCallComplete,
  onDetailView,
  onSimilarView,
  selectedAccounts
}) => {
  const { t } = useLanguage();
  const authContext = useAuth();
  const socket = useSocket();
  const { user } = authContext;
  const { agents, paymentMethods } = useApp();
  const [callDuration, setCallDuration] = useState<number>(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [showRemarkForm, setShowRemarkForm] = useState(true);
  const [remark, setRemark] = useState("");
  const [disposition, setDisposition] = useState<string>("other");

  const [showPromiseDetails, setShowPromiseDetails] = useState<boolean>(false);
  const [promiseAmount, setPromiseAmount] = useState<string>("");

  const [promiseDate, setPromiseDate] = useState<string>(
    format(new Date(), "yyyy-MM-dd"),
  );
  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [assignedStaff, setAssignedStaff] = useState<string>("");
  // Simulate call progression
  useEffect(() => {
    if (!isOpen) {
      setCallStatus("dialing");
      setCallDuration(0);
      return;
    }
  }, [isOpen]);

  // Call duration timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (callStatus === "connected") {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    if (callStatus === "ended") {
      setShowRemarkForm(true);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [callStatus]);

  const handleEndCall = () => {
    if (callStatus === "connected" || callStatus === "dialing") {
      setShowRemarkForm(true);
      setCallStatus("ended");
      endCall();
    } else {
      setCallStatus("ended");
      setTimeout(() => {
        onClose();
      }, 1000);
    }
  };

  const getMinPromiseDate = () => {
    return format(new Date(), "yyyy-MM-dd"); // today as minimum
  };
  const handleChangeCallDisposition = (value: string) => {
    setDisposition(value);
    if (value === STATUS_PROMISE_TO_PAY) {
      setShowPromiseDetails(true);
    } else {
      setShowPromiseDetails(false);
    }
  };
  const handleSaveRemark = async () => {
    if (accountId) {
      const payload = {
        phoneNumber: phoneNumber,
        callType: "outbound",
        startTime: new Date(Date.now() - callDuration * 1000).toISOString(),
        endTime: new Date().toISOString(),
        duration: callDuration,
        status: "completed",
        callerName: contactName,
        remark: remark.trim(),
        disposition: disposition,
        account: {
          id: accountId,
        },
        agent: {
          id: user?.id,
        },
        campaign: {
          id: campaignId == '' ? null : campaignId,
        },
        selectedAccounts: selectedAccounts || [],
      };
      const response = await saveCallRecord(payload);
      if (response && onCallComplete) {
        onCallComplete({
          duration: callDuration,
          remark: remark.trim(),
          disposition,
          callRecord: response,
        });
      }
      if (showPromiseDetails) {
        savePromisePayment();
      }
    }
    setCallStatus("ended");
    setTimeout(() => {
      onClose();
      // Reset form
      setShowRemarkForm(false);
      setRemark("");
      setDisposition("other");
    }, 1000);
  };
  const saveCallRecord = async (payload: any): Promise<CallRecord | false> => {
    
    const response: ApiResponse = await apiClient.post(
      API_ENDPOINTS.CALL_RECORD,
      payload,
    );
    socket.emit("update_user_live_status", {
      userId: user?.id,
      status: "Available",
    });
    const viciDialerUser = import.meta.env.VITE_VICIDIALER_USER;
    const viciDialerPassword = import.meta.env.VITE_VICIDIALER_PASSWORD;
    const viciDialerUrl = import.meta.env.VITE_VICIDIALER_URL;
    setTimeout(function () {
      console.log("display_name", session.remote_identity.display_name);
      callRequest(
        `${viciDialerUrl}/agc/api.php?source=test&user=${viciDialerUser}&pass=${viciDialerPassword}&agent_user=${user?.ext}&function=ra_call_control&stage=HANGUP&status=TEST88&value=${session.remote_identity.display_name}`,
      );
    }, 3000);
    if (!response.success) {
      toast({
        title: t("message.something_wrong"),
        description: response.message,
        variant: "destructive",
      });
      return false;
    }
    return response.data;
  };
  const savePromisePayment = async () => {
    
    const promisePayload: PromiseFormData = {
      accountId: Number(accountId),
      phoneNumber: phoneNumber,
      amount: parseFloat(promiseAmount),
      promiseDate: promiseDate,
      paymentMethodId: Number(paymentMethod),
      agentId: Number(assignedStaff),
      remark: remark.trim(),
    };
    const promiseResponse: ApiResponse = await apiClient.post(
      API_ENDPOINTS.PROMISE_PAYMENTS,
      promisePayload,
    );
    if (!promiseResponse.success) {
      toast({
        title: t("message.failed_to_save_promise_to_pay"),
        description: promiseResponse.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: t("message.promise_to_pay_saved"),
        description: t("message.the_promise_to_pay_details_have_been_saved_successfully"),
        variant: "default",
      });
      setShowPromiseDetails(false);
    }
  };
  const handleSkipRemark = async () => {
    if (onCallComplete) {
      onCallComplete({
        duration: callDuration,
        remark: "",
        disposition: "other",
      });
    }

    if (accountId) {
      const payload = {
        phoneNumber: phoneNumber,
        callType: "outbound",
        startTime: new Date(Date.now() - callDuration * 1000).toISOString(),
        endTime: new Date().toISOString(),
        duration: callDuration,
        status: "failed",
        callerName: contactName,
        remark: "",
        disposition: disposition,
        account: {
          id: accountId,
        },
        agent: {
          id: user?.id,
        },
        campaign: {
          id: campaignId == '' ? null : campaignId,
        },
        selectedAccounts: selectedAccounts || [],
      };
      const response = await saveCallRecord(payload);
      if (response && onCallComplete) {
        onCallComplete({
          duration: callDuration,
          remark: remark.trim(),
          disposition,
          callRecord: response,
        });
      }
      if (showPromiseDetails) {
        savePromisePayment();
      }
    }
    setCallStatus("ended");
    setTimeout(() => {
      onClose();
      setShowRemarkForm(false);
      setRemark("");
      setDisposition("other");
    }, 1000);
  };
  const handleClose = () => {
    setShowRemarkForm(false);
    onClose();
  };

  const getStatusText = () => {
    switch (callStatus) {
      case "dialing":
        return "Dialing...";
      case "ringing":
        return "Ringing...";
      case "connected":
        return "Connected";
      case "ended":
        return "Call Ended";
      default:
        return "";
    }
  };

  const getStatusColor = () => {
    switch (callStatus) {
      case "dialing":
        return "bg-blue-100 text-blue-800";
      case "ringing":
        return "bg-yellow-100 text-yellow-800";
      case "connected":
        return "bg-green-100 text-green-800";
      case "ended":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle className="text-center">
            {callStatus === "ended" ? "Call Ended" : "Calling"}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center space-y-6 py-4">
          {/* Contact Avatar and Info */}
          <div className="flex flex-col items-center space-y-3">
            <Avatar className="h-20 w-20">
              <AvatarImage src={contactInfo?.avatar} />
              <AvatarFallback className="text-lg">
                {contactName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="text-center">
              <h3 className="text-xl font-semibold">{contactName}</h3>
              <p className="text-gray-600">{phoneNumber}</p>
              {contactInfo?.company && (
                <p className="text-sm text-gray-500">{contactInfo.company}</p>
              )}
              <div>
                <Badge className="mt-2 bg-gray-100 text-gray-800">
                  {t("label.pinfl")} {contactInfo?.pinfl || "N/A"}
                </Badge>
                {onSimilarView && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onSimilarView(true)}
                    className="w-full sm:w-auto ml-2 mt-5  bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                  >
                    <User className="h-4 w-4 mr-1" /> {t("button.similar")}
                  </Button>
                )}
              </div>
            </div>
          </div>
          {onDetailView && (
            <div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onDetailView(true)}
                className="w-full sm:w-auto bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
              >
                <Eye className="h-4 w-4 mr-1" /> {t("button.view_details")}
              </Button>
            </div>
          )}

          {/* Call Status */}
          <div className="flex flex-col items-center space-y-2">
            <Badge className={getStatusColor()}>
              {callStatus === "dialing" && (
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
              )}
              {getStatusText()}
            </Badge>

            {callStatus === "connected" && (
              <div className="flex items-center space-x-1 text-sm text-gray-600">
                <Clock className="h-4 w-4" />
                <span>{formatCallDuration(callDuration)}</span>
              </div>
            )}
          </div>
          {callStatus === "connected" && (
            <div className="grid grid-cols-3 gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, "*", 0, "#"].map((number) => (
                <Button
                  key={number}
                  variant="outline"
                  size="sm"
                  className="rounded-full h-11 w-11"
                >
                  {number}
                </Button>
              ))}
            </div>
          )}
          {/* Call Controls */}
          {callStatus !== "ended" && (
            <div className="flex items-center space-x-4">
              {/* Mute Button */}
              <Button
                variant={isMuted ? "default" : "outline"}
                size="lg"
                className="rounded-full h-14 w-14"
                onClick={() => setIsMuted(!isMuted)}
                disabled={callStatus !== "connected"}
              >
                {isMuted ? (
                  <>
                    <MicOff className="h-6 w-6" />
                    {t("button.unmute")}
                  </>
                ) : (
                  <>
                    <Mic className="h-6 w-6" />
                    {t("button.mute")}
                  </>
                )}
              </Button>

              {/* End Call Button */}
              <Button
                variant="destructive"
                size="lg"
                className="rounded-full h-16 w-16"
                onClick={handleEndCall}
              >
                <PhoneOff className="h-7 w-7" /> {t("button.end")}
              </Button>

              {/* Speaker Button */}
              <Button
                variant={isSpeakerOn ? "default" : "outline"}
                size="lg"
                className="rounded-full h-14 w-14"
                onClick={() => setIsSpeakerOn(!isSpeakerOn)}
                disabled={callStatus !== "connected"}
              >
                {isSpeakerOn ? (
                  <>
                    <Volume2 className="h-6 w-6" />
                    {t("button.headset")}
                  </>
                ) : (
                  <>
                    <VolumeX className="h-6 w-6" />
                    {t("button.speaker")}
                  </>
                )}
              </Button>
            </div>
          )}
          {/* Call ended message */}
          {callStatus === "ended" && (
            <div className="text-center text-gray-600">
              <p>{t("label.call_duration")} {formatCallDuration(callDuration)}</p>
            </div>
          )}

          {/* Remark Form */}
          {callStatus === "ended" && showRemarkForm && (
            <div className="w-full space-y-4 border-t pt-4">
              <div className="text-center">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <h4 className="font-semibold">{t("label.add_call_remark")}</h4>
                <p className="text-sm text-gray-600">
                  {t("label.calls_dialogs_calling_remark_subtitle")}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <Label htmlFor="disposition">{t("label.call_disposition")}</Label>
                  <Select
                    value={disposition}
                    onValueChange={(value: string) =>
                      handleChangeCallDisposition(value)
                    }
                    defaultValue={authContext?.statuses?.[0]?.code}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.calls_dialogs_calling_disposition_placeholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      {authContext?.statuses?.map((status: any) => (
                        <SelectItem key={status.id} value={status.code}>
                          {status.code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="remark">{t("label.remark")}</Label>
                  <Textarea
                    id="remark"
                    placeholder={t("label.enter_call_details_customer_response_next_steps_etc")}
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    rows={3}
                  />
                </div>
                {/* Promise-to-Pay Details */}
                {showPromiseDetails && (
                  <div className="space-y-4 p-4 border rounded-lg bg-blue-50">
                    <div className="flex items-center gap-2 mb-3">
                      <DollarSign className="h-5 w-5 text-blue-600" />
                      <h5 className="font-semibold text-blue-800">
                        {t("label.promise_to_pay_details")}
                      </h5>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="promiseAmount">
                          {t("label.promise_amount")}
                        </Label>
                        <Input
                          id="promiseAmount"
                          type="number"
                          placeholder={t("label.0_00")}
                          value={promiseAmount}
                          onChange={(e) => setPromiseAmount(e.target.value)}
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="promiseDate">{t("label.promise_date")}</Label>
                        <Input
                          id="promiseDate"
                          type="date"
                          value={promiseDate}
                          onChange={(e) => setPromiseDate(e.target.value)}
                          min={getMinPromiseDate()}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="paymentMethod">{t("label.payment_method")}</Label>
                        <Select
                          value={paymentMethod}
                          onValueChange={setPaymentMethod}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={t("label.calls_dialogs_calling_ptp_method_placeholder")} />
                          </SelectTrigger>
                          <SelectContent>
                            {paymentMethods.map((m) => (
                              <SelectItem key={m.id} value={String(m.id)}>
                                {m.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="assignedStaff">
                          {t("label.assign_follow_up_to")}
                        </Label>
                        <Select
                          value={assignedStaff}
                          onValueChange={setAssignedStaff}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={t("label.select_staff")} />
                          </SelectTrigger>
                          <SelectContent>
                            {/* <SelectItem value="current_user">Current User</SelectItem> */}
                            {agents?.map((agent: Agent) => (
                              <SelectItem key={agent.id} value={agent.id}>
                                {agent.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex space-x-2">
                  <Button onClick={handleSaveRemark} className="flex-1">
                    {t("button.save_remark")}
                  </Button>
                  <Button
                    onClick={handleSkipRemark}
                    variant="outline"
                    className="flex-1"
                  >
                    {t("button.skip")}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CampaignCallingDialog;
