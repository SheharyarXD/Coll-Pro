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
import { API_ENDPOINTS } from "@/constants";
import { STATUS_PROMISE_TO_PAY } from "@/constants/common.ts";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext.tsx";
import { useLanguage } from "@/contexts/LanguageContext.tsx";
import { CallRecord } from "@/Interfaces/CallRecord.interface.ts";
import apiClient from "@/lib/api";
import { formatCallDuration } from "@/lib/callUtils.ts";
import { connectUA, endCall, startCall } from "@/lib/sip.ts";
import { ApiResponse } from "@/types/api";
import { StatusCode } from "@/types/system-settings";
import { format } from "date-fns";
import {
    Clock,
    DollarSign,
    Loader2,
    MessageSquare,
    Mic,
    MicOff,
    PhoneOff,
    Volume2,
    VolumeX,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "./ui/use-toast";
import { InfoModal } from "./InfoToolTip";

interface Agent {
  id: string;
  name: string;
  [key: string]: any;
}

interface CallingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  contactName: string;
  phoneNumber: string;
  contactInfo?: {
    email?: string;
    company?: string;
    avatar?: string;
  };
  accountId?: string;
  onCallComplete?: (callData: {
    duration: number;
    remark: string;
    disposition: string;
    callRecord?: CallRecord | null;
  }) => void;
  // Optional: limit dispositions by module and/or override with a provided list
  moduleId?: number;
  dispositionStatuses?: StatusCode[];
  // Notify parent when a case is created successfully so UI can update immediately
  onCaseCreated?: (accountId: number | string) => void;
}

export interface PaymentMethod {
  id: number;
  name: string;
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

const CallingDialog: React.FC<CallingDialogProps> = ({
  isOpen,
  onClose,
  contactName,
  phoneNumber,
  contactInfo,
  accountId,
  onCallComplete,
  moduleId,
  dispositionStatuses,
  onCaseCreated,
}) => {
  const authContext = useAuth();
      const [script, setScript] = useState<string | null>(null);
  const { t } = useLanguage();
  const { user, statuses } = authContext;
  const { agents } = useApp();
  const [callStatus, setCallStatus] = useState<CallStatus>("dialing");
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [showRemarkForm, setShowRemarkForm] = useState(false);
  const [remark, setRemark] = useState("");
  const [disposition, setDisposition] = useState<string>("other");
  const [showPromiseDetails, setShowPromiseDetails] = useState<boolean>(false);
  const [promiseAmount, setPromiseAmount] = useState<string>("");

  const [promiseDate, setPromiseDate] = useState<string>(
    format(new Date(), "yyyy-MM-dd"),
  );

  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [assignedStaff, setAssignedStaff] = useState<string>("");
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

  const audioRef = useRef<HTMLAudioElement>(null);
  // Simulate call progression
  useEffect(() => {
    if (!isOpen) {
      setCallStatus("dialing");
      setCallDuration(0);
      return;
    }
    fetchPaymentMethods();
    connectUA(
      authContext,
      function (status) {
        if (status === "connected") {
          setCallStatus(status);
        } else if (status === "Registered" && phoneNumber != "") {
          startCall(phoneNumber, function (status) {
            // console.log('startCall',status)
            setCallStatus(status);
          });
        }
        console.log("connectUA Status", status,phoneNumber);
      },
      (stream) => {
        // console.log('stream',stream);
        if (audioRef.current && stream) {
          audioRef.current.srcObject = stream;
          audioRef.current.play().catch((err) => {
            console.error("Failed to play stream:", err);
          });
        }
      },
    );

const fetchScript = async () => {
  try {
    const page = 1;
    const limit = 1;
    const search = "";

    const response = await apiClient.get<ApiResponse<any>>(
      `${API_ENDPOINTS.SCRIPTS}?page=${page}&limit=${limit}&search=${search}`
    );

    const scriptData = response.data?.data?.[0];

    if (!scriptData) {
      setScript("No script available");
      return;
    }

    // Replace keywords dynamically
    let content = scriptData.content || "";

    // Replace placeholders with actual values
    content = content
      .replace(/{{contactName}}/g, contactName || "")
      .replace(/{{phoneNumber}}/g, phoneNumber || "")
      .replace(/{{accountId}}/g, accountId || "")
      .replace(/{{email}}/g, contactInfo?.email || "")
      .replace(/{{company}}/g, contactInfo?.company || "");

    setScript(content);
  } catch (error) {
    console.error("Failed to fetch script:", error);
    setScript("Failed to load script");
  }
};
// call it
if (isOpen) fetchScript();
  }, [isOpen]);

  // After 30 second call end

  // useEffect(() => {
  //   if (!isOpen) return;
  //   const timeout = setTimeout(() => {
  //     if (callStatus === "dialing") {
  //       handleEndCall();
  //     }
  //   }, 30000);
  // }, [isOpen, callStatus]);

  // Call duration timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (callStatus === "connected") {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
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

  // Infer moduleId from provided dispositionStatuses when not explicitly provided
  const inferredModuleId = React.useMemo(() => {
    if (!moduleId && Array.isArray(dispositionStatuses) && dispositionStatuses.length > 0) {
      const ids = new Set<number>();
      for (const st of dispositionStatuses) {
        if (Array.isArray(st.moduleIds) && st.moduleIds.length > 0) {
          st.moduleIds.forEach((id) => ids.add(id));
        } else if (Array.isArray(st.modules) && st.modules.length > 0) {
          st.modules.forEach((m) => ids.add(m.id));
        }
      }
      return ids.size === 1 ? Array.from(ids)[0] : undefined;
    }
    return moduleId;
  }, [moduleId, dispositionStatuses]);
  // Build the available statuses list for disposition select
  const availableStatuses: StatusCode[] = React.useMemo(() => {
    // If caller provided explicit list, use it
    if (Array.isArray(dispositionStatuses) && dispositionStatuses.length > 0) {
      return dispositionStatuses;
    }
    // Otherwise, filter global statuses by module when possible
    if (inferredModuleId) {
      return (statuses || []).filter((st: StatusCode) => {
        if (Array.isArray(st.moduleIds)) return st.moduleIds.includes(inferredModuleId);
        if (Array.isArray(st.modules)) return st.modules.some((m) => m.id === inferredModuleId);
        return false;
      });
    }
    // Fallback to all statuses
    return statuses || [];
  }, [dispositionStatuses, inferredModuleId, statuses]);

  const getMinPromiseDate = () => {
    return format(new Date(), "yyyy-MM-dd"); // today as minimum
  };


  const handleSaveRemark = async () => {
    
    if (accountId) {
      // Create call record
      const payload = {
        phoneNumber: phoneNumber,
        callType: "inbound",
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
  // Include module identifiers for backend (camelCase and snake_case for compatibility)
  moduleId: inferredModuleId,
  module_id: inferredModuleId,
      };

      // If disposition is HC, create a new case
      console.log("Current disposition:", disposition);
      if (disposition === "HC") {
        console.log("Creating case for HC disposition");
        try {
          // First get the account details
          const accountResponse: ApiResponse = await apiClient.get(
            `${API_ENDPOINTS.ACCOUNT}/${accountId}`,
          );
          if (!accountResponse.success) {
            throw new Error("Failed to fetch account details");
          }

          const account = accountResponse.data;
          // Choose a default case status id from available statuses (prefer new -> active -> open)
          const preferred = ["new", "active", "open"] as const;
          const defaultStatus = preferred
            .map((code) =>
              (availableStatuses || []).find(
                (s) => (s.code || "").toLowerCase() === code,
              ),
            )
            .find((s) => s && s.id != null);
          const statusId = defaultStatus?.id
            ? Number(defaultStatus.id)
            : (availableStatuses || [])[0]?.id
              ? Number((availableStatuses as any)[0].id)
              : undefined;

          const casePayload = {
            accountId: parseInt(accountId),
            agentId: user?.id ? parseInt(String(user.id), 10) : undefined,
            originalAmount: parseFloat(account.totalDebt || "0"),
            currentBalance: parseFloat(account.overdueDebt || "0"),
            daysPastDue: parseInt(account.daysOverdue || "0"),
            lastPaymentDate: new Date(),
            notes: remark.trim(),
            priority: "high",
            statusId,
            nextAction: "Follow up after hard collection categorization",
            nextActionDate: new Date(),
          };

          console.log("Case payload:", casePayload);

          const response: ApiResponse = await apiClient.post(
            API_ENDPOINTS.CASES,
            casePayload,
          );
          if (!response.success) {
            toast({
              title: t("message.failed_title"),
              description: response.message,
              variant: "destructive",
            });
          } else {
            toast({
              title: t("message.calls_dialogs_calling_toast_case_success_title"),
              description: t("message.calls_dialogs_calling_toast_case_success_description"),
              variant: "default",
            });
            // Inform parent so it can remove the account immediately from dashboard
            if (onCaseCreated && accountId) {
              onCaseCreated(accountId);
            }
          }
        } catch (error) {
          console.error("Error creating case:", error);
          toast({
            title: t("message.error"),
            description: t("message.calls_dialogs_calling_toast_case_error_description"),
            variant: "destructive",
          });
        }
      }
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
    if (!response.success) {
      toast({
        title: t("message.something_went_wrong_wu7zkq"),
        description: response.message,
        variant: "destructive",
      });
      return false;
    }
    return response.data;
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
        callType: "inbound",
        startTime: new Date(Date.now() - callDuration * 1000).toISOString(),
        endTime: new Date().toISOString(),
        duration: callDuration,
        status: "failed",
        callerName: contactName,
        remark: "",
        disposition: status,
        account: {
          id: accountId,
        },
        agent: {
          id: user?.id,
        },
  moduleId: inferredModuleId,
  module_id: inferredModuleId,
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
  const handleChangeCallDisposition = (value: string) => {
    setDisposition(value);
    console.log(
      "--------------------------------------------------------------",
    );
    console.log(value);
    if (value === STATUS_PROMISE_TO_PAY) {
      setShowPromiseDetails(true);
    } else {
      setShowPromiseDetails(false);
    }
  };
  const fetchPaymentMethods = async () => {
    const response: ApiResponse = await apiClient.get(
      API_ENDPOINTS.PAYMENT_METHOD,
    );
    if (response.success) {
      setPaymentMethods(response.data);
    }
  };

  const getStatusText = () => {
    
    switch (callStatus) {
      case "dialing":
        return t("label.calls_dialogs_calling_status_dialing");
      case "ringing":
        return t("label.calls_dialogs_calling_status_ringing");
      case "connected":
        return t("label.connected");
      case "ended":
        return t("button.call_ended");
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
            {callStatus === "ended"
              ? t("button.call_ended")
              : t("label.calling")}
          </DialogTitle>
        </DialogHeader>
        <audio
          className={t("label.d_none")}
          ref={audioRef}
          style={{ display: "none" }}
          autoPlay
          controls
        />
        <div className="flex flex-col items-center space-y-6 py-4">
          {/* Contact Avatar and Info */}
          <div className="flex flex-col items-center space-y-3">
            <Avatar className="h-20 w-20">
              <AvatarImage src={contactInfo?.avatar} />
              <AvatarFallback className="text-lg">
                {contactName
                  ?.split(" ")
                  ?.map((n) => n[0])
                  ?.join("")
                  ?.toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="text-center">
              <h3 className="text-xl font-semibold">{contactName}</h3>
              <p className="text-gray-600">{phoneNumber}</p>
              {contactInfo?.company && (
                <p className="text-sm text-gray-500">{contactInfo.company}</p>
              )}
            </div>
          </div>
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
{script && (
  <InfoModal
    content={
      <div className="p-4 max-h-96 overflow-y-auto">
        <h4 className="font-semibold text-gray-800 mb-2">Script</h4>
        <p className="text-gray-700 whitespace-pre-line">{script}</p>
      </div>
    }
  />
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

          {/* Remark Form */}
          {showRemarkForm && (
            <div className="w-full space-y-4 border-t pt-4">
              <div className="text-center">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <h4 className="font-semibold">{t("label.add_call_remark")}</h4>
                <p className="text-sm text-gray-600">{t("label.calls_dialogs_calling_remark_subtitle")}</p>
              </div>

              <div className="space-y-3">
                <div>
                  <Label htmlFor="disposition">{t("label.call_disposition")}</Label>
                  <Select
                    value={disposition}
                    onValueChange={(value: string) =>
                      handleChangeCallDisposition(value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.calls_dialogs_calling_disposition_placeholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      {availableStatuses?.map((status: StatusCode) => (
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
                      <h5 className="font-semibold text-blue-800">{t("label.promise_to_pay_details")}</h5>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="promiseAmount">{t("label.promise_amount")}</Label>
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
                        <Label htmlFor="assignedStaff">{t("label.assign_follow_up_to")}</Label>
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

          {/* Call ended message */}
          {callStatus === "ended" && !showRemarkForm && (
            <div className="text-center text-gray-600">
              <p>
                {t("label.call_duration")} {formatCallDuration(callDuration)}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CallingDialog;
