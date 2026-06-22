import React from "react";
import { Button } from "./ui/button";
import {
  initiateAllCalls,
  pauseAllCalls,
  disconnectAllCalls,
  getCallStatus,
  CallResult,
} from "../lib/callUtils";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "../contexts/LanguageContext";

interface CallAllButtonProps {
  // You can add props here if needed, e.g., for styling or specific behavior
}

import { useState, useEffect } from "react";

interface CallStatusData {
  isCalling: boolean;
  isPaused: boolean;
}

const CallAllButton: React.FC<CallAllButtonProps> = () => {
  const { t } = useLanguage();
  const [callStatus, setCallStatus] = useState<CallStatusData>({
    isCalling: false,
    isPaused: false,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    
    const fetchCallStatus = async () => {
      
      setLoading(true);
      setError(null);
      try {
        // Simulate fetching call status from an API
        await new Promise((resolve) => setTimeout(resolve, 500));
        setCallStatus(getCallStatus()); // Assuming getCallStatus is an existing utility
      } catch (err) {
        setError(t("message.failed_to_fetch_call_status"));
      } finally {
        setLoading(false);
      }
    };

    fetchCallStatus();
    const interval = setInterval(fetchCallStatus, 1000); // Update status every second
    return () => clearInterval(interval);
  }, []);

  const handleInitiateAllCalls = async () => {
    
    const success: CallResult = await initiateAllCalls();
    if (success) {
      toast({
        title: t("message.call_initiation"),
        description: t("message.call_initiation_process_started"),
      });
    } else {
      toast({
        title: t("message.error"),
        description:
          t("message.failed_to_initiate_calls_calls_might_already_be_in_progress"),
      });
    }
    setCallStatus(getCallStatus());
  };

  const handlePauseAllCalls = async () => {
    
    const success: CallResult = await pauseAllCalls();
    if (success) {
      toast({
        title: t("button.agent_tracker_success"),
        description: t("message.calls_paused"),
      });
    } else {
      toast({
        title: t("message.error"),
        description:
          t("message.failed_to_pause_calls_no_active_calls_or_calls_already_pause"),
      });
    }
    setCallStatus(getCallStatus());
  };

  const handleDisconnectAllCalls = async () => {
    
    const success = await disconnectAllCalls();
    if (success) {
      toast({
        title: t("button.agent_tracker_success"),
        description: t("message.calls_disconnected"),
      });
    } else {
      toast({
        title: t("message.error"),
        description:
          t("message.failed_to_disconnect_calls_no_active_calls_to_disconnect"),
      });
    }
    setCallStatus(getCallStatus());
  };

  return (
    <div className="flex space-x-2">
      {loading && <p>{t("label.loading_call_status")}</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && !error && (
        <>
          <Button
            onClick={handleInitiateAllCalls}
            disabled={callStatus.isCalling && !callStatus.isPaused}
          >
            {callStatus.isCalling ? "Calling..." : "Initiate All Calls"}
          </Button>
          <Button
            onClick={handlePauseAllCalls}
            disabled={!callStatus.isCalling || callStatus.isPaused}
          >
            {t("button.pause_calls")}
          </Button>
          <Button
            onClick={handleDisconnectAllCalls}
            disabled={!callStatus.isCalling}
          >
            {t("button.disconnect_calls")}
          </Button>
        </>
      )}
    </div>
  );
};

export default CallAllButton;
